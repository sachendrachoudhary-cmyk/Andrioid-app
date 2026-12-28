"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Pencil,
  Trash2,
  UserCheck,
  Video,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AdminCard,
  ConfirmModal,
  INPUT_CLASS,
  LABEL_CLASS,
  PRIMARY_BTN_CLASS,
  SECONDARY_BTN_CLASS,
  StatusBadge,
  ToastBanner,
  type ToastState,
  formatDateTime,
  formatInr,
} from "../../_components/ui";

const EXAM_OPTIONS = [
  "Class 11",
  "Class 12",
  "JEE Main",
  "JEE Advanced",
  "NEET",
  "IISER",
  "NEST",
  "BSc-MSc Dual",
];

interface StudentDetailResponse {
  student: {
    id: string;
    full_name: string;
    email: string;
    phone?: string | null;
    target_exam?: string | null;
    class_level?: string | null;
    is_village_student: boolean;
    plan_tier: string;
    parent_whatsapp?: string | null;
    parent_email?: string | null;
    notifications_enabled?: boolean;
  };
  analytics: {
    avgScore: number | null;
    bestRank: number | null;
    totalTests: number;
    materialsStudied: number;
    doubtsAsked: number;
    flashcardsCount: number;
    subjectBreakdown: Array<{ subject: string; sessions: number }>;
    scoreTrend: Array<{ label: string; score: number; percentile: number }>;
  };
  linkedMentors: Array<{
    id: string;
    teacher_id: string;
    teacher_name: string;
    teacher_email: string;
    hours: number;
    final_amount: number;
    payment_status: string;
    scheduled_at: string | null;
    meet_link: string | null;
  }>;
  testAttempts: Array<{
    id: string;
    test_title: string;
    score: number;
    max_score: number;
    national_rank: number | null;
    percentile: number | null;
    personalized_chapters: string[];
    submitted_at: string;
  }>;
  enrolledCourses: Array<{
    id: string;
    title: string;
    subject: string;
    exam_target: string;
    price: number;
  }>;
}

export function StudentDetailClient({ studentId }: { studentId: string }) {
  const router = useRouter();
  const [data, setData] = useState<StudentDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    target_exam: "JEE Main",
    class_level: "12",
    is_village_student: false,
    plan_tier: "free",
    parent_whatsapp: "",
    parent_email: "",
  });

  const loadStudent = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/students/${studentId}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: json.error || "Student profile not found.",
        });
        setData(null);
      } else {
        setData(json);
        const s = json.student;
        setForm({
          full_name: s.full_name ?? "",
          email: s.email ?? "",
          phone: s.phone ?? "",
          target_exam: s.target_exam ?? "JEE Main",
          class_level: s.class_level ?? "12",
          is_village_student: Boolean(s.is_village_student),
          plan_tier: s.plan_tier ?? "free",
          parent_whatsapp: s.parent_whatsapp ?? "",
          parent_email: s.parent_email ?? "",
        });
      }
    } catch {
      setToast({ type: "error", message: "Network error loading student." });
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    void loadStudent();
  }, [loadStudent]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/students/${studentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: json.error || "Failed to update student profile.",
        });
      } else {
        setToast({
          type: "success",
          message: "Student profile updated in Supabase.",
        });
        await loadStudent();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/students/${studentId}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: json.error || "Failed to delete student.",
        });
        setConfirmDelete(false);
      } else {
        router.replace("/admin/students");
        router.refresh();
      }
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <AdminCard className="p-10 text-center text-sm text-[#556966]">
        Loading student profile & progress analytics...
      </AdminCard>
    );
  }

  if (!data) {
    return (
      <AdminCard className="p-8 text-center">
        <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
          Student profile not found.
        </p>
        <Link href="/admin/students" className={`${SECONDARY_BTN_CLASS} mt-4`}>
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </Link>
      </AdminCard>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/students" className={SECONDARY_BTN_CLASS}>
          <ArrowLeft className="h-4 w-4" />
          <span>All Students</span>
        </Link>
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-500/20 dark:text-rose-300"
        >
          <Trash2 className="h-4 w-4" />
          <span>Delete Student</span>
        </button>
      </div>

      {/* Progress KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminCard className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
            Avg All-India Score
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {data.analytics.avgScore !== null
              ? `${data.analytics.avgScore}/100`
              : "—"}
          </p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
            Best National Rank
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {data.analytics.bestRank ? `#${data.analytics.bestRank}` : "—"}
          </p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
            Materials Studied
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {data.analytics.materialsStudied}
          </p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
            AI Doubts & Flashcards
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {data.analytics.doubtsAsked} / {data.analytics.flashcardsCount}
          </p>
        </AdminCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Edit Form */}
        <AdminCard className="p-6 lg:col-span-5">
          <div className="mb-5 flex items-center gap-2.5">
            <Pencil className="h-5 w-5 text-[#00B79E]" />
            <div>
              <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                Edit Student Profile
              </h2>
              <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                Manage exam track, village flag, plan tier, and parent contacts
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Student Name</label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) =>
                  setForm({ ...form, full_name: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLASS}>Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Student Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={LABEL_CLASS}>Target Exam</label>
                <select
                  value={form.target_exam}
                  onChange={(e) =>
                    setForm({ ...form, target_exam: e.target.value })
                  }
                  className={INPUT_CLASS}
                >
                  {EXAM_OPTIONS.map((ex) => (
                    <option key={ex} value={ex}>
                      {ex}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>Class Level</label>
                <select
                  value={form.class_level}
                  onChange={(e) =>
                    setForm({ ...form, class_level: e.target.value })
                  }
                  className={INPUT_CLASS}
                >
                  <option value="11">Class 11</option>
                  <option value="12">Class 12</option>
                  <option value="Dropper">Dropper</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>Plan Tier</label>
                <select
                  value={form.plan_tier}
                  onChange={(e) =>
                    setForm({ ...form, plan_tier: e.target.value })
                  }
                  className={INPUT_CLASS}
                >
                  <option value="free">Free</option>
                  <option value="pro">Pro</option>
                  <option value="mentorship">Mentorship</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLASS}>Parent WhatsApp</label>
                <input
                  type="text"
                  value={form.parent_whatsapp}
                  onChange={(e) =>
                    setForm({ ...form, parent_whatsapp: e.target.value })
                  }
                  placeholder="+91 9876543210"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Parent Email</label>
                <input
                  type="email"
                  value={form.parent_email}
                  onChange={(e) =>
                    setForm({ ...form, parent_email: e.target.value })
                  }
                  placeholder="parent@example.com"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] px-3.5 py-2.5 text-sm font-medium text-[#011338] dark:border-[#2C3332] dark:bg-[#141717] dark:text-[#F1F5F4]">
              <input
                type="checkbox"
                checked={form.is_village_student}
                onChange={(e) =>
                  setForm({ ...form, is_village_student: e.target.checked })
                }
                className="h-4 w-4 accent-[#00B79E]"
              />
              <span>Village Student Flag (Unlocks Rural Discounts)</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className={`${PRIMARY_BTN_CLASS} w-full`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{saving ? "Saving..." : "Save Student Profile"}</span>
            </button>
          </form>
        </AdminCard>

        {/* Analytics & Linkages */}
        <div className="space-y-6 lg:col-span-7">
          {/* Progress Charts */}
          <div className="grid gap-6 md:grid-cols-2">
            <AdminCard className="p-5">
              <div className="mb-3 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#00B79E]" />
                <h3 className="font-display text-sm font-bold text-[#011338] dark:text-[#F1F5F4]">
                  Score Progression (/100)
                </h3>
              </div>
              <div className="h-48 w-full">
                {data.analytics.scoreTrend.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-xs text-[#556966]">
                    No test scores yet
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.analytics.scoreTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#DDE7E4" opacity={0.5} />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#607471" }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#607471" }} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="score"
                        name="Score"
                        stroke="#00B79E"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: "#00B79E" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </AdminCard>

            <AdminCard className="p-5">
              <div className="mb-3 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#00B79E]" />
                <h3 className="font-display text-sm font-bold text-[#011338] dark:text-[#F1F5F4]">
                  Subject Activity (PCMB)
                </h3>
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.analytics.subjectBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#DDE7E4" opacity={0.5} />
                    <XAxis dataKey="subject" tick={{ fontSize: 10, fill: "#607471" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#607471" }} />
                    <Tooltip />
                    <Bar
                      dataKey="sessions"
                      name="Materials Opened"
                      fill="#00B79E"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </AdminCard>
          </div>

          {/* Linked Teacher */}
          <AdminCard className="p-6">
            <div className="mb-3 flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-[#00B79E]" />
              <h3 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                Linked Teacher & Paid Mentorship ({data.linkedMentors.length})
              </h3>
            </div>
            {data.linkedMentors.length === 0 ? (
              <p className="text-xs text-[#556966]">
                This student is not yet connected to a mentor. Link one from{" "}
                <Link
                  href="/admin/users"
                  className="font-semibold text-[#009984] underline"
                >
                  Users & Linkage
                </Link>
                .
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.linkedMentors.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-3.5 dark:border-[#2C3332] dark:bg-[#141717]"
                  >
                    <div>
                      <Link
                        href={`/admin/teachers/${m.teacher_id}`}
                        className="text-sm font-semibold text-[#011338] hover:text-[#009984] dark:text-[#F1F5F4]"
                      >
                        {m.teacher_name}
                      </Link>
                      <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                        {m.hours} hr(s) · {formatInr(m.final_amount)} ·{" "}
                        {formatDateTime(m.scheduled_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge tone="emerald">
                        {m.payment_status}
                      </StatusBadge>
                      {m.meet_link && (
                        <a
                          href={m.meet_link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#00B79E] px-2.5 py-1.5 text-xs font-semibold text-white"
                        >
                          <Video className="h-3.5 w-3.5" />
                          Meet
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>

          {/* Test Attempts */}
          <AdminCard className="p-6">
            <div className="mb-3 flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-[#00B79E]" />
              <h3 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                All-India Test Attempts ({data.testAttempts.length})
              </h3>
            </div>
            {data.testAttempts.length === 0 ? (
              <p className="text-xs text-[#556966]">
                No Sunday All-India Test attempts submitted yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DDE7E4] text-[11px] uppercase tracking-wider text-[#556966] dark:border-[#282E2D]">
                      <th className="pb-2.5 pr-3 font-semibold">Test</th>
                      <th className="pb-2.5 pr-3 font-semibold">Score</th>
                      <th className="pb-2.5 pr-3 font-semibold">Rank</th>
                      <th className="pb-2.5 pr-3 font-semibold">Percentile</th>
                      <th className="pb-2.5 font-semibold">Submitted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF4F2] dark:divide-[#242929]">
                    {data.testAttempts.map((a) => (
                      <tr key={a.id}>
                        <td className="py-2.5 pr-3 font-semibold text-[#011338] dark:text-[#F1F5F4]">
                          {a.test_title}
                        </td>
                        <td className="py-2.5 pr-3 font-bold tabular-nums">
                          <StatusBadge
                            tone={Number(a.score) < 50 ? "rose" : "emerald"}
                          >
                            {a.score}/{a.max_score}
                          </StatusBadge>
                        </td>
                        <td className="py-2.5 pr-3 tabular-nums">
                          {a.national_rank ? `AIR #${a.national_rank}` : "—"}
                        </td>
                        <td className="py-2.5 pr-3 tabular-nums">
                          {a.percentile !== null ? `${a.percentile}%` : "—"}
                        </td>
                        <td className="py-2.5 tabular-nums text-[#556966] dark:text-[#9AA8A5]">
                          {formatDateTime(a.submitted_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminCard>
        </div>
      </div>

      <ConfirmModal
        open={confirmDelete}
        title="Delete Student Profile?"
        description={`This permanently removes ${data.student.full_name} and all their test attempts, course enrollments, and bookings.`}
        confirmLabel="Delete Permanently"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
