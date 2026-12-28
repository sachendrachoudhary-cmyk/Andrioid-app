import {
  LandingExperience,
  type AppPublicConfig,
} from "@/components/landing/LandingExperience";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/server/supabase";

export const dynamic = "force-dynamic";

const DEFAULT_CONFIG: AppPublicConfig = {
  app_download_link:
    "https://play.google.com/store/apps/details?id=com.gyavu.app",
  exam_cycle: "2027-2028",
  sunday_test_schedule: "Every Sunday · 12:00 PM IST · 100 Marks",
  mentorship_rate_inr_per_hour: 700,
};

function extractString(raw: unknown, fallback: string): string {
  if (typeof raw === "string" && raw.trim()) return raw.trim();
  if (raw && typeof raw === "object") {
    const rec = raw as Record<string, unknown>;
    if (typeof rec.url === "string" && rec.url.trim()) return rec.url.trim();
    if (typeof rec.cycle === "string" && rec.cycle.trim()) return rec.cycle.trim();
    if (typeof rec.value === "string" && rec.value.trim()) return rec.value.trim();
  }
  return fallback;
}

async function loadInitialAppConfig(): Promise<AppPublicConfig> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_CONFIG;
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("app_settings")
      .select("key, value")
      .in("key", ["app_download_link", "current_exam_cycle"]);

    if (error || !Array.isArray(data)) {
      return DEFAULT_CONFIG;
    }

    const next: AppPublicConfig = { ...DEFAULT_CONFIG };
    for (const row of data) {
      if (row.key === "app_download_link") {
        next.app_download_link = extractString(
          row.value,
          DEFAULT_CONFIG.app_download_link
        );
      } else if (row.key === "current_exam_cycle") {
        next.exam_cycle = extractString(row.value, DEFAULT_CONFIG.exam_cycle);
      }
    }
    return next;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default async function HomePage() {
  const initialConfig = await loadInitialAppConfig();
  return <LandingExperience initialConfig={initialConfig} />;
}
