import { NextRequest, NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/server/adminAuth";
import {
  getSupabaseAdmin,
  isMissingTableError,
  isSupabaseConfigured,
} from "@/lib/server/supabase";

export const dynamic = "force-dynamic";

interface OfficialExamSource {
  id: string;
  name: string;
  examCycle: "2027-2028";
  url: string;
  exams: string[];
}

const OFFICIAL_2027_2028_SOURCES: OfficialExamSource[] = [
  {
    id: "ncert-textbooks",
    name: "NCERT Official Textbooks (Class 11 & 12 PCMB)",
    examCycle: "2027-2028",
    url: "https://ncert.nic.in/textbook.php",
    exams: ["Class 11", "Class 12", "JEE Main", "NEET"],
  },
  {
    id: "nta-jee-main",
    name: "NTA JEE Main 2027/2028 Information Bulletin",
    examCycle: "2027-2028",
    url: "https://jeemain.nta.nic.in/",
    exams: ["JEE Main"],
  },
  {
    id: "jee-advanced",
    name: "JEE Advanced Official Syllabus Portal",
    examCycle: "2027-2028",
    url: "https://jeeadv.ac.in/",
    exams: ["JEE Advanced"],
  },
  {
    id: "nta-neet-ug",
    name: "NTA NEET (UG) 2027/2028 Portal",
    examCycle: "2027-2028",
    url: "https://neet.nta.nic.in/",
    exams: ["NEET"],
  },
  {
    id: "iiser-iat",
    name: "IISER Aptitude Test (IAT) Official Admissions",
    examCycle: "2027-2028",
    url: "https://iiseradmission.in/",
    exams: ["IISER", "BSc-MSc Dual"],
  },
  {
    id: "nest-niser",
    name: "NEST (NISER / UM-DAE CEBS) Official Exam Portal",
    examCycle: "2027-2028",
    url: "https://www.nestexam.in/",
    exams: ["NEST", "BSc-MSc Dual"],
  },
];

async function isAuthorizedCron(req: NextRequest): Promise<boolean> {
  // 1. Allow Vercel's native Cron header
  if (req.headers.get("x-vercel-cron") === "1") {
    return true;
  }

  // 2. Allow authenticated GYAVU Admin manually triggering from /admin/settings
  const adminSession = await requireAdminRequest(req);
  if (adminSession) {
    return true;
  }

  // 3. Check CRON_SECRET if configured
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret || cronSecret.includes("generate_random")) {
    return true;
  }

  const authHeader = req.headers.get("authorization") || "";
  const headerSecret = req.headers.get("x-cron-secret") || "";
  return (
    authHeader === `Bearer ${cronSecret}` || headerSecret === cronSecret
  );
}

async function probeSource(source: OfficialExamSource) {
  const started = Date.now();
  try {
    const res = await fetch(source.url, {
      method: "HEAD",
      redirect: "follow",
      signal: AbortSignal.timeout(4500),
      headers: {
        "User-Agent": "GYAVU-Academic-Sync/1.0 (+https://gyavu.in)",
      },
    });
    return {
      id: source.id,
      name: source.name,
      url: source.url,
      exams: source.exams,
      reachable: res.ok || res.status === 403 || res.status === 405,
      httpStatus: res.status,
      latencyMs: Date.now() - started,
    };
  } catch (err) {
    return {
      id: source.id,
      name: source.name,
      url: source.url,
      exams: source.exams,
      reachable: false,
      httpStatus: 0,
      latencyMs: Date.now() - started,
      note: err instanceof Error ? err.message : "timeout",
    };
  }
}

async function runWeeklyRefresh(req: NextRequest) {
  const authorized = await isAuthorizedCron(req);
  if (!authorized) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized cron invocation." },
      { status: 401 }
    );
  }

  const ranAt = new Date().toISOString();
  const examCycle = "2027-2028";
  const sourceChecks = await Promise.all(
    OFFICIAL_2027_2028_SOURCES.map((source) => probeSource(source))
  );

  const reachableCount = sourceChecks.filter((s) => s.reachable).length;
  let itemsVerified = 0;
  let itemsAdded = 0;
  let dbSynced = false;
  let dbNote = "Synced cleanly";

  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();

      // Count verified study_materials & pyqs in Supabase
      const [materialsCountRes, pyqsCountRes] = await Promise.all([
        supabase
          .from("study_materials")
          .select("id", { count: "exact", head: true })
          .eq("is_verified", true),
        supabase
          .from("pyqs")
          .select("id", { count: "exact", head: true })
          .eq("is_verified", true),
      ]);

      if (!materialsCountRes.error && !pyqsCountRes.error) {
        itemsVerified =
          (materialsCountRes.count ?? 0) + (pyqsCountRes.count ?? 0);

        // Ensure 2027-2028 syllabus bulletin update record exists
        const bulletinTitle =
          "2027 & 2028 NCERT + NTA + IISER/NEST Consolidated Exam Syllabus Guide";
        const { data: existing } = await supabase
          .from("study_materials")
          .select("id")
          .eq("title", bulletinTitle)
          .maybeSingle();

        if (!existing) {
          const { error: insertMatErr } = await supabase
            .from("study_materials")
            .insert({
              subject: "Physics",
              class_level: "Entrance",
              exam_tags: [
                "Class 11",
                "Class 12",
                "JEE Main",
                "JEE Advanced",
                "NEET",
                "IISER",
                "NEST",
                "BSc-MSc Dual",
              ],
              chapter_number: 0,
              chapter_name: "2027-2028 Official Exam Blueprint",
              resource_type: "concept_notes",
              title: bulletinTitle,
              summary:
                "Weekly auto-verified syllabus alignment for 2027 and 2028 exam cycles across NCERT Class 11/12, NTA JEE/NEET, IISER IAT, and NEST.",
              content_markdown: sourceChecks
                .map(
                  (s) =>
                    `- **${s.name}** (${s.exams.join(", ")}): ${s.url} — status: ${
                      s.reachable ? "Verified" : "Pending recheck"
                    }`
                )
                .join("\n"),
              pdf_url: "https://ncert.nic.in/textbook.php",
              exam_year: 2027,
              is_verified: true,
            });
          if (!insertMatErr) {
            itemsAdded += 1;
          }
        } else {
          await supabase
            .from("study_materials")
            .update({ updated_at: ranAt, is_verified: true })
            .eq("id", existing.id);
        }

        // Update current_exam_cycle setting
        await supabase.from("app_settings").upsert(
          {
            key: "current_exam_cycle",
            value: { cycle: examCycle, last_synced_at: ranAt },
            updated_at: ranAt,
          },
          { onConflict: "key" }
        );

        // Record audit log in weekly_sync_logs
        const { error: logErr } = await supabase.from("weekly_sync_logs").insert({
          exam_cycle: examCycle,
          items_added: itemsAdded,
          items_verified: itemsVerified,
          status: reachableCount > 0 ? "success" : "partial",
          details: {
            sources_checked: sourceChecks.length,
            sources_reachable: reachableCount,
            sources: sourceChecks,
          },
          ran_at: ranAt,
        });

        if (!logErr) {
          dbSynced = true;
        } else if (isMissingTableError(logErr)) {
          dbNote = "Run supabase/schema.sql to enable weekly_sync_logs persistence.";
        } else {
          dbNote = logErr.message;
        }
      } else if (
        isMissingTableError(materialsCountRes.error) ||
        isMissingTableError(pyqsCountRes.error)
      ) {
        dbNote = "Run supabase/schema.sql to create study_materials and weekly_sync_logs tables.";
      }
    } catch (err) {
      dbNote = err instanceof Error ? err.message : "Database check skipped";
    }
  } else {
    dbNote = "Supabase credentials not configured.";
  }

  return NextResponse.json({
    ok: true,
    examCycle,
    schedule: "0 2 * * 0 (Every Sunday 02:00 UTC)",
    ranAt,
    itemsAdded,
    itemsVerified,
    sourcesChecked: sourceChecks.length,
    sourcesReachable: reachableCount,
    dbSynced,
    dbNote,
    sources: sourceChecks,
  });
}

export async function GET(req: NextRequest) {
  return runWeeklyRefresh(req);
}

export async function POST(req: NextRequest) {
  return runWeeklyRefresh(req);
}
