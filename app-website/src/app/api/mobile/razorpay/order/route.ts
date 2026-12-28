import { NextRequest } from "next/server";
import {
  getRazorpayClient,
  getRazorpayPublicKey,
  isRazorpayConfigured,
} from "@/lib/server/razorpay";
import {
  getSupabaseAdmin,
  isMissingTableError,
  isSupabaseConfigured,
} from "@/lib/server/supabase";
import { mobileJson, mobileOptions } from "@/lib/server/cors";

export const dynamic = "force-dynamic";

const BASE_RATE_INR_PER_HOUR = 700;

interface CreateOrderBody {
  studentId?: string;
  teacherId?: string;
  hours?: number;
  discountCode?: string;
  isVillageStudent?: boolean;
  studentName?: string;
  studentEmail?: string;
  studentPhone?: string;
  teacherName?: string;
  scheduledAt?: string;
}

interface DiscountSummary {
  code: string;
  discountPercent: number;
  flatAmount: number;
  isVillageSpecial: boolean;
  savedInr: number;
  source: "supabase" | "builtin";
}

export async function OPTIONS() {
  return mobileOptions();
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as CreateOrderBody;
    const hours = Math.min(20, Math.max(1, Math.round(Number(body.hours ?? 1))));
    const subtotalInr = hours * BASE_RATE_INR_PER_HOUR;
    const rawCode = (body.discountCode ?? "").trim().toUpperCase();

    let isVillageEligible = Boolean(body.isVillageStudent);
    let appliedDiscount: DiscountSummary | null = null;
    let discountError: string | null = null;

    if (isSupabaseConfigured() && body.studentId && !isVillageEligible) {
      try {
        const supabase = getSupabaseAdmin();
        const { data: profile } = await supabase
          .from("profiles")
          .select("is_village_student")
          .eq("id", body.studentId)
          .maybeSingle();
        if (profile?.is_village_student) {
          isVillageEligible = true;
        }
      } catch {
        // ignore profile lookup error
      }
    }

    if (rawCode) {
      let resolvedFromDb = false;

      if (isSupabaseConfigured()) {
        try {
          const supabase = getSupabaseAdmin();
          const { data: discount, error } = await supabase
            .from("discounts")
            .select("*")
            .ilike("code", rawCode)
            .maybeSingle();

          if (!error && discount) {
            resolvedFromDb = true;
            const now = Date.now();
            const validFrom = discount.valid_from
              ? new Date(discount.valid_from).getTime()
              : 0;
            const validUntil = discount.valid_until
              ? new Date(discount.valid_until).getTime()
              : Infinity;

            if (!discount.is_active) {
              discountError = "This discount code is currently inactive.";
            } else if (now < validFrom) {
              discountError = "This discount code is not active yet.";
            } else if (now > validUntil) {
              discountError = "This discount code has expired.";
            } else if (
              typeof discount.max_uses === "number" &&
              discount.max_uses > 0 &&
              (discount.current_uses ?? 0) >= discount.max_uses
            ) {
              discountError = "This discount code has reached its usage limit.";
            } else if (discount.is_village_special && !isVillageEligible) {
              discountError =
                "This code is reserved for Village / Rural Student scholarship profiles.";
            } else {
              const pct = Number(discount.discount_percent ?? 0);
              const flat = Number(discount.flat_amount ?? 0);
              const pctSaving = Math.round((subtotalInr * pct) / 100);
              const savedInr = Math.min(subtotalInr, Math.max(pctSaving, flat));
              appliedDiscount = {
                code: String(discount.code).toUpperCase(),
                discountPercent: pct,
                flatAmount: flat,
                isVillageSpecial: Boolean(discount.is_village_special),
                savedInr,
                source: "supabase",
              };
            }
          } else if (error && !isMissingTableError(error)) {
            console.warn("[razorpay/order] discount lookup error:", error.message);
          }
        } catch (err) {
          console.warn("[razorpay/order] discount DB check skipped:", err);
        }
      }

      // Built-in fallback codes only if DB had no match and schema isn't seeded yet
      if (!resolvedFromDb && !discountError) {
        if (rawCode === "VILLAGE50" || rawCode === "GRAMIN50") {
          if (!isVillageEligible) {
            discountError =
              "Enable the Village Student scholarship flag in your profile to apply this code.";
          } else {
            const savedInr = Math.round(subtotalInr * 0.5);
            appliedDiscount = {
              code: rawCode,
              discountPercent: 50,
              flatAmount: 0,
              isVillageSpecial: true,
              savedInr,
              source: "builtin",
            };
          }
        } else if (rawCode === "GYAVU20" || rawCode === "GYAVU10") {
          const pct = rawCode === "GYAVU20" ? 20 : 10;
          const savedInr = Math.round((subtotalInr * pct) / 100);
          appliedDiscount = {
            code: rawCode,
            discountPercent: pct,
            flatAmount: 0,
            isVillageSpecial: false,
            savedInr,
            source: "builtin",
          };
        } else if (rawCode === "MERIT150") {
          const savedInr = Math.min(subtotalInr, 150);
          appliedDiscount = {
            code: rawCode,
            discountPercent: 0,
            flatAmount: 150,
            isVillageSpecial: false,
            savedInr,
            source: "builtin",
          };
        } else {
          discountError = "Invalid or unrecognized discount code.";
        }
      }
    }

    if (discountError) {
      return mobileJson(
        {
          ok: false,
          error: discountError,
          subtotalInr,
          ratePerHourInr: BASE_RATE_INR_PER_HOUR,
        },
        400
      );
    }

    const discountAmountInr = appliedDiscount?.savedInr ?? 0;
    const finalAmountInr = Math.max(1, subtotalInr - discountAmountInr);
    const amountPaise = Math.round(finalAmountInr * 100);
    const receipt = `gyavu_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

    if (!isRazorpayConfigured()) {
      return mobileJson(
        {
          ok: false,
          error:
            "Razorpay server credentials are missing. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.",
        },
        503
      );
    }

    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes: {
        student_id: body.studentId ?? "",
        teacher_id: body.teacherId ?? "",
        hours: String(hours),
        discount_code: appliedDiscount?.code ?? "",
        platform: "GYAVU",
      },
    });

    const origin = req.nextUrl.origin;
    const checkoutParams = new URLSearchParams({
      orderId: order.id,
      amount: String(amountPaise),
      currency: "INR",
      name: body.studentName || "GYAVU Student",
      email: body.studentEmail || "",
      phone: body.studentPhone || "",
      description: `GYAVU 1:1 Mentorship (${hours} hr${hours > 1 ? "s" : ""})${
        body.teacherName ? ` with ${body.teacherName}` : ""
      }`,
    });

    return mobileJson({
      ok: true,
      orderId: order.id,
      receipt: order.receipt,
      amount: amountPaise,
      currency: "INR",
      hours,
      ratePerHourInr: BASE_RATE_INR_PER_HOUR,
      subtotalInr,
      discountAmountInr,
      finalAmountInr,
      appliedDiscount,
      keyId: getRazorpayPublicKey(),
      checkoutUrl: `${origin}/api/mobile/checkout?${checkoutParams.toString()}`,
    });
  } catch (err) {
    console.error("[razorpay/order] error:", err);
    return mobileJson(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Unable to create Razorpay mentorship order.",
      },
      500
    );
  }
}
