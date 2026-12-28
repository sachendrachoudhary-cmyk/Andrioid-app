import {
  getSupabaseAdmin,
  isMissingTableError,
  isSupabaseConfigured,
} from "@/lib/server/supabase";
import { getRazorpayPublicKey } from "@/lib/server/razorpay";
import { mobileJson, mobileOptions } from "@/lib/server/cors";

export const dynamic = "force-dynamic";

const DEFAULT_DOWNLOAD_LINK =
  "https://play.google.com/store/apps/details?id=com.gyavu.app";

const DEFAULT_ANNOUNCEMENTS = [
  {
    id: "sunday-test-weekly",
    title: "Sunday All-India Live Test — 12:00 PM IST",
    body: "100-mark personalized test generated from the NCERT & PYQ chapters you studied this week.",
    tag: "Weekly Live Test",
  },
  {
    id: "exam-cycle-2027-2028",
    title: "2027 & 2028 Exam Cycles Active",
    body: "Updated syllabus & verified NCERT chapters for Class 11, Class 12, JEE, NEET, IISER IAT, NEST & BSc-MSc Dual.",
    tag: "Syllabus Sync",
  },
];

function extractSettingValue<T>(raw: unknown, fallback: T): T {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw === "object" && raw !== null) {
    const record = raw as Record<string, unknown>;
    if ("url" in record && typeof record.url === "string") {
      return record.url as unknown as T;
    }
    if ("value" in record && record.value !== undefined) {
      return record.value as T;
    }
    if ("cycle" in record && typeof record.cycle === "string") {
      return record.cycle as unknown as T;
    }
  }
  return raw as T;
}

export async function OPTIONS() {
  return mobileOptions();
}

export async function GET() {
  let appDownloadLink = DEFAULT_DOWNLOAD_LINK;
  let examCycle = "2027-2028";
  let announcements = DEFAULT_ANNOUNCEMENTS;
  let whatsappAutomationStatus = "configured_optional";
  let source: "supabase" | "default" = "default";
  let updatedAt: string | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from("app_settings")
        .select("key, value, updated_at");

      if (!error && Array.isArray(data) && data.length > 0) {
        source = "supabase";
        for (const row of data) {
          if (row.updated_at && (!updatedAt || row.updated_at > updatedAt)) {
            updatedAt = row.updated_at;
          }
          if (row.key === "app_download_link") {
            const val = extractSettingValue<string>(row.value, DEFAULT_DOWNLOAD_LINK);
            if (typeof val === "string" && val.trim().length > 0) {
              appDownloadLink = val.trim();
            }
          } else if (row.key === "current_exam_cycle") {
            const val = extractSettingValue<string>(row.value, "2027-2028");
            if (typeof val === "string" && val.trim().length > 0) {
              examCycle = val.trim();
            }
          } else if (row.key === "announcements") {
            if (Array.isArray(row.value) && row.value.length > 0) {
              announcements = row.value;
            }
          } else if (row.key === "whatsapp_automation_status") {
            const val = extractSettingValue<string>(row.value, whatsappAutomationStatus);
            if (typeof val === "string") {
              whatsappAutomationStatus = val;
            }
          }
        }
      } else if (error && !isMissingTableError(error)) {
        console.warn("[app-config] Supabase error:", error.message);
      }
    } catch (err) {
      console.warn("[app-config] fallback to defaults:", err);
    }
  }

  return mobileJson({
    app_name: "GYAVU",
    tagline: "Learn Smarter. Rise Higher.",
    app_download_link: appDownloadLink,
    exam_cycle: examCycle,
    announcements,
    whatsapp_automation_status: whatsappAutomationStatus,
    mentorship_rate_inr_per_hour: 700,
    sunday_test_schedule: "Every Sunday · 12:00 PM IST · 100 Marks",
    razorpay_key_id: getRazorpayPublicKey(),
    updated_at: updatedAt ?? new Date().toISOString(),
    source,
  });
}
