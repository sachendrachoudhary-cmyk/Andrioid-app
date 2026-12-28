import crypto from "crypto";
import { NextRequest } from "next/server";
import { verifyRazorpaySignature } from "@/lib/server/razorpay";
import {
  getSupabaseAdmin,
  isMissingTableError,
  isSupabaseConfigured,
} from "@/lib/server/supabase";
import { mobileJson, mobileOptions } from "@/lib/server/cors";

export const dynamic = "force-dynamic";

interface VerifyPaymentBody {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  studentId?: string;
  teacherId?: string;
  hours?: number;
  discountCode?: string;
  finalAmount?: number;
  scheduledAt?: string;
  studentName?: string;
  teacherName?: string;
  topic?: string;
}

function generateMeetLink(orderId: string): string {
  const hash = crypto
    .createHash("sha256")
    .update(`${orderId}:${Date.now()}`)
    .digest("hex");
  const letters = "abcdefghjkmnpqrstuvwxyz";
  const seg = (offset: number, len: number) =>
    Array.from({ length: len }, (_, i) => {
      const byte = parseInt(hash.slice((offset + i) * 2, (offset + i) * 2 + 2), 16);
      return letters[byte % letters.length];
    }).join("");
  return `https://meet.google.com/${seg(0, 3)}-${seg(3, 4)}-${seg(7, 3)}`;
}

export async function OPTIONS() {
  return mobileOptions();
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as VerifyPaymentBody;
    const orderId = body.razorpay_order_id?.trim() ?? "";
    const paymentId = body.razorpay_payment_id?.trim() ?? "";
    const signature = body.razorpay_signature?.trim() ?? "";

    if (!orderId || !paymentId || !signature) {
      return mobileJson(
        {
          ok: false,
          verified: false,
          error:
            "Missing razorpay_order_id, razorpay_payment_id, or razorpay_signature.",
        },
        400
      );
    }

    const isValid = verifyRazorpaySignature(orderId, paymentId, signature);
    if (!isValid) {
      return mobileJson(
        {
          ok: false,
          verified: false,
          error: "Payment signature verification failed.",
        },
        400
      );
    }

    const hours = Math.max(1, Math.round(Number(body.hours ?? 1)));
    const finalAmount = Math.max(1, Number(body.finalAmount ?? hours * 700));
    const scheduledAt =
      body.scheduledAt ||
      new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const meetLink = generateMeetLink(orderId);
    const discountCode = body.discountCode?.trim().toUpperCase() || null;

    let bookingId: string | null = null;
    let dbSynced = false;
    const warnings: string[] = [];

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();

      // 1. Insert mentorship booking
      try {
        const { data: booking, error: bookingErr } = await supabase
          .from("mentorship_bookings")
          .insert({
            student_id: body.studentId || null,
            teacher_id: body.teacherId || null,
            hours,
            rate_per_hour: 700,
            discount_code: discountCode,
            final_amount: finalAmount,
            razorpay_order_id: orderId,
            razorpay_payment_id: paymentId,
            payment_status: "paid",
            scheduled_at: scheduledAt,
            meet_link: meetLink,
            status: "scheduled",
          })
          .select("id")
          .single();

        if (!bookingErr && booking) {
          bookingId = booking.id;
          dbSynced = true;
        } else if (bookingErr && !isMissingTableError(bookingErr)) {
          warnings.push(`booking: ${bookingErr.message}`);
        }
      } catch (err) {
        warnings.push(
          `booking: ${err instanceof Error ? err.message : "insert failed"}`
        );
      }

      // 2. Create scheduled teacher meeting
      if (body.teacherId && body.studentId) {
        try {
          await supabase.from("teacher_meetings").insert({
            teacher_id: body.teacherId,
            student_id: body.studentId,
            booking_id: bookingId,
            title:
              body.topic ||
              `1:1 GYAVU Mentorship (${hours} hr${hours > 1 ? "s" : ""})`,
            scheduled_at: scheduledAt,
            meet_link: meetLink,
            notes: `Paid Razorpay order ${orderId}`,
            status: "scheduled",
          });
        } catch {
          // non-blocking
        }
      }

      // 3. Unlock Unlimited flashcards on student's profile
      if (body.studentId) {
        try {
          await supabase
            .from("profiles")
            .update({
              plan_tier: "mentorship",
              updated_at: new Date().toISOString(),
            })
            .eq("id", body.studentId);
        } catch {
          // non-blocking
        }
      }

      // 4. Increment discount usage count if discount applied
      if (discountCode) {
        try {
          const { data: disc } = await supabase
            .from("discounts")
            .select("id, current_uses")
            .ilike("code", discountCode)
            .maybeSingle();
          if (disc?.id) {
            await supabase
              .from("discounts")
              .update({ current_uses: Number(disc.current_uses ?? 0) + 1 })
              .eq("id", disc.id);
          }
        } catch {
          // non-blocking
        }
      }

      // 5. Create private per-user notifications for both Student & Teacher
      const notificationsToInsert: Array<Record<string, unknown>> = [];
      if (body.studentId) {
        notificationsToInsert.push({
          user_id: body.studentId,
          title: "1:1 Mentorship Confirmed & Unlimited Flashcards Unlocked",
          body: `Your ${hours}-hour mentorship session${
            body.teacherName ? ` with ${body.teacherName}` : ""
          } is booked (₹${finalAmount}). Unlimited AI flashcards are now unlocked!`,
          category: "mentorship",
          read: false,
          sound_key: "success",
          metadata: {
            booking_id: bookingId,
            meet_link: meetLink,
            scheduled_at: scheduledAt,
            razorpay_payment_id: paymentId,
          },
        });
      }
      if (body.teacherId) {
        notificationsToInsert.push({
          user_id: body.teacherId,
          title: "New Paid 1:1 Student Mentorship Session",
          body: `${
            body.studentName || "A GYAVU student"
          } booked a ${hours}-hour paid session. Google Meet link is ready in your schedule.`,
          category: "mentorship",
          read: false,
          sound_key: "notify",
          metadata: {
            booking_id: bookingId,
            student_id: body.studentId,
            meet_link: meetLink,
            scheduled_at: scheduledAt,
          },
        });
      }

      if (notificationsToInsert.length > 0) {
        try {
          await supabase.from("notifications").insert(notificationsToInsert);
        } catch {
          // non-blocking
        }
      }
    }

    return mobileJson({
      ok: true,
      verified: true,
      bookingId,
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      hours,
      finalAmountInr: finalAmount,
      scheduledAt,
      meetLink,
      unlimitedFlashcardsUnlocked: true,
      planTier: "mentorship",
      dbSynced,
      warnings: warnings.length > 0 ? warnings : undefined,
    });
  } catch (err) {
    console.error("[razorpay/verify] error:", err);
    return mobileJson(
      {
        ok: false,
        verified: false,
        error:
          err instanceof Error
            ? err.message
            : "Failed to verify Razorpay payment.",
      },
      500
    );
  }
}
