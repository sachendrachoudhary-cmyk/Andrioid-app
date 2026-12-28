"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  GraduationCap,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import {
  AdminCard,
  INPUT_CLASS,
  LABEL_CLASS,
  MigrationNotice,
  PRIMARY_BTN_CLASS,
  SECONDARY_BTN_CLASS,
  StatusBadge,
  ToastBanner,
  type ToastState,
} from "../_components/ui";

interface StudentSummary {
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
  tests_taken: number;
  avg_score: number | null;
  best_rank: number | null;
  linked_teacher_name: string | null;
  enrolled_courses_count: number;
  created_at: string;
}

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

export function StudentsListClient() {
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [examFilter, setExamFilter] = useState("ALL");
  const [villageOnly, setVillageOnly] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [creating, setCreating] = useState(false);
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

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/students", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const data = await res.json();
      setMigrationRequired(Boolean(data.migrationRequired));
      setStudents(data.students ?? []);
    } catch {
      setToast({ type: "error", message: "Failed to load student profiles." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (villageOnly && !s.is_village_student) return false;
      if (examFilter !== "ALL" && s.target_exam !== examFilter) return false;
      if (
        q &&
        !`${s.full_name} ${s.email} ${s.target_exam ?? ""} ${s.linked_teacher_name ?? ""}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [students, search, examFilter, villageOnly]);

  async function handleCreateStudent(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: json.error || "Failed to add student.",
        });
      } else {
        setToast({
          type: "success",
          message: `Student "${json.student.full_name}" added.`,
        });
        setShowAdd(false);
        setForm({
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
        await loadStudents();
      }
    } finally {
      setCreating(false);
    }
  }

  const villageCount = students.filter((s) => s.is_village_student).length;
  const mentorshipCount = students.filter(
    (s) => s.plan_tier === "mentorship" || s.plan_tier === "pro"
  ).length;
  const activeTesters = students.filter((s) => s.tests_taken > 0).length;

  return (
    <div className="space-y-6">
      <MigrationNotice visible={migrationRequired} />

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminCard className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
            Total Students
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {students.length}
          </p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
            Village Students
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {villageCount}
          </p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
            Pro / Mentorship Tier
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {mentorshipCount}
          </p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
            All-India Test Takers
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {activeTesters}
          </p>
        </AdminCard>
      </div>

      {/* Filters & Toolbar */}
      <AdminCard className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F827F]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search students by name, email, mentor..."
                className={`${INPUT_CLASS} pl-10`}
              />
            </div>

            <select
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
              className="rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] px-3 py-2.5 text-xs font-semibold text-[#011338] dark:border-[#2C3332] dark:bg-[#141717] dark:text-[#F1F5F4]"
            >
              <option value="ALL">All Exams</option>
              {EXAM_OPTIONS.map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </select>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] px-3 py-2.5 text-xs font-semibold text-[#011338] dark:border-[#2C3332] dark:bg-[#141717] dark:text-[#F1F5F4]">
              <input
                type="checkbox"
                checked={villageOnly}
                onChange={(e) => setVillageOnly(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#00B79E]"
              />
              <span>Village Only</span>
            </label>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className={PRIMARY_BTN_CLASS}
            >
              <Plus className="h-4 w-4" />
              <span>Add Student</span>
            </button>
            <button
              type="button"
              onClick={loadStudents}
              className={SECONDARY_BTN_CLASS}
              aria-label="Refresh students"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>
      </AdminCard>

      {/* Table */}
      <AdminCard className="overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#556966]">
            Loading student profiles...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <GraduationCap className="mx-auto h-8 w-8 text-[#00B79E]" />
            <p className="mt-3 font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
              No student profiles found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#DDE7E4] bg-[#F7FAF9] text-xs uppercase tracking-wider text-[#556966] dark:border-[#282E2D] dark:bg-[#141717] dark:text-[#9AA8A5]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Student</th>
                  <th className="px-5 py-3.5 font-semibold">Target / Class</th>
                  <th className="px-5 py-3.5 font-semibold">Plan & Access</th>
                  <th className="px-5 py-3.5 font-semibold">Test Performance</th>
                  <th className="px-5 py-3.5 font-semibold">Linked Mentor</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F2] dark:divide-[#242929]">
                {filtered.map((s) => (
                  <tr
                    key={s.id}
                    className="group hover:bg-[#F7FAF9]/75 dark:hover:bg-[#202424]/75"
                  >
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/students/${s.id}`}
                        className="font-semibold text-[#011338] group-hover:text-[#009984] dark:text-[#F1F5F4] dark:group-hover:text-[#3CD8C0]"
                      >
                        {s.full_name || "Unnamed Student"}
                      </Link>
                      <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                        {s.email}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <p className="font-semibold text-[#011338] dark:text-[#F1F5F4]">
                        {s.target_exam || "—"}
                      </p>
                      <p className="text-[#556966] dark:text-[#9AA8A5]">
                        Class {s.class_level || "—"}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        <StatusBadge
                          tone={s.plan_tier === "mentorship" ? "teal" : "neutral"}
                        >
                          {s.plan_tier || "free"}
                        </StatusBadge>
                        {s.is_village_student && (
                          <StatusBadge tone="amber">Village</StatusBadge>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs tabular-nums">
                      {s.tests_taken > 0 ? (
                        <div>
                          <span className="font-semibold text-[#011338] dark:text-[#F1F5F4]">
                            Avg {s.avg_score}/100
                          </span>
                          <p className="text-[#556966] dark:text-[#9AA8A5]">
                            {s.tests_taken} tests
                            {s.best_rank ? ` · Best AIR #${s.best_rank}` : ""}
                          </p>
                        </div>
                      ) : (
                        <span className="text-[#6B7E7B]">No tests yet</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs">
                      {s.linked_teacher_name ? (
                        <StatusBadge tone="emerald">
                          {s.linked_teacher_name}
                        </StatusBadge>
                      ) : (
                        <span className="text-[#6B7E7B]">Unlinked</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/students/${s.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DDE7E4] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#011338] transition hover:border-[#00B79E] hover:text-[#009984] dark:border-[#2C3332] dark:bg-[#191C1C] dark:text-[#F1F5F4] dark:hover:border-[#00B79E]"
                      >
                        <span>Manage</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      {/* Add Student Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111313]/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-[#DDE7E4] bg-[#FFFFFF] p-6 shadow-editorial-hover dark:border-[#282E2D] dark:bg-[#191C1C]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#011338] dark:text-[#F1F5F4]">
                Add Student Profile
              </h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-lg p-1 text-[#556966] hover:bg-[#EEF4F2] dark:hover:bg-[#232727]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateStudent} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Full Name</label>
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
                <div>
                  <label className={LABEL_CLASS}>Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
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
                    <option value="Dropper">Dropper / Entrance</option>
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
              <label className="flex items-center gap-2.5 text-sm font-medium text-[#011338] dark:text-[#F1F5F4]">
                <input
                  type="checkbox"
                  checked={form.is_village_student}
                  onChange={(e) =>
                    setForm({ ...form, is_village_student: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#00B79E]"
                />
                <span>Eligible for Village Student Special Discounts</span>
              </label>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className={SECONDARY_BTN_CLASS}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className={PRIMARY_BTN_CLASS}
                >
                  {creating ? "Creating..." : "Create Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
