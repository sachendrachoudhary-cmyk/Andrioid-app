"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Plus,
  RefreshCw,
  Search,
  UserCheck,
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
  formatDateTime,
  formatInr,
} from "../_components/ui";

interface TeacherSummary {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  target_exam?: string | null;
  subjects?: string[];
  hourly_rate?: number;
  experience_years?: number;
  is_active?: boolean;
  connected_students_count: number;
  total_meetings_count: number;
  total_revenue: number;
  last_login_at: string | null;
  created_at: string;
}

export function TeachersListClient() {
  const [teachers, setTeachers] = useState<TeacherSummary[]>([]);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<ToastState | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    target_exam: "JEE / NEET / IISER",
    subjects: "Physics, Mathematics",
    hourly_rate: "700",
    experience_years: "5",
    bio: "",
  });

  const loadTeachers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/teachers", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const data = await res.json();
      setMigrationRequired(Boolean(data.migrationRequired));
      setTeachers(data.teachers ?? []);
    } catch {
      setToast({ type: "error", message: "Failed to load teachers list." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTeachers();
  }, [loadTeachers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teachers.filter(
      (t) =>
        !q ||
        `${t.full_name} ${t.email} ${t.phone ?? ""} ${t.target_exam ?? ""} ${(t.subjects ?? []).join(" ")}`
          .toLowerCase()
          .includes(q)
    );
  }, [teachers, search]);

  async function handleCreateTeacher(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/admin/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: form.full_name,
          email: form.email,
          phone: form.phone,
          target_exam: form.target_exam,
          subjects: form.subjects,
          hourly_rate: Number(form.hourly_rate || 700),
          experience_years: Number(form.experience_years || 0),
          bio: form.bio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: data.error || "Could not create teacher profile.",
        });
      } else {
        setToast({
          type: "success",
          message: `Teacher "${data.teacher.full_name}" added successfully.`,
        });
        setShowAdd(false);
        setForm({
          full_name: "",
          email: "",
          phone: "",
          target_exam: "JEE / NEET / IISER",
          subjects: "Physics, Mathematics",
          hourly_rate: "700",
          experience_years: "5",
          bio: "",
        });
        await loadTeachers();
      }
    } finally {
      setCreating(false);
    }
  }

  const totalConnectedStudents = teachers.reduce(
    (sum, t) => sum + t.connected_students_count,
    0
  );
  const totalRevenue = teachers.reduce((sum, t) => sum + t.total_revenue, 0);

  return (
    <div className="space-y-6">
      <MigrationNotice visible={migrationRequired} />

      {/* Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <AdminCard className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
            Total Mentors
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {teachers.length}
          </p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
            Active Paid Mentees
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {totalConnectedStudents}
          </p>
        </AdminCard>
        <AdminCard className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
            Cumulative Mentorship Revenue
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {formatInr(totalRevenue)}
          </p>
        </AdminCard>
      </div>

      {/* Toolbar */}
      <AdminCard className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[240px] flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F827F]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search teachers by name, subject, or email..."
              className={`${INPUT_CLASS} pl-10`}
            />
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className={PRIMARY_BTN_CLASS}
            >
              <Plus className="h-4 w-4" />
              <span>Add Teacher</span>
            </button>
            <button
              type="button"
              onClick={loadTeachers}
              className={SECONDARY_BTN_CLASS}
              aria-label="Refresh teachers"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>
      </AdminCard>

      {/* Teacher Directory Table */}
      <AdminCard className="overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#556966]">
            Loading teacher directory...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <UserCheck className="mx-auto h-8 w-8 text-[#00B79E]" />
            <p className="mt-3 font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
              No teacher profiles found
            </p>
            <p className="mt-1 text-xs text-[#556966] dark:text-[#9AA8A5]">
              Add a teacher mentor above or register via the GYAVU mobile app.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#DDE7E4] bg-[#F7FAF9] text-xs uppercase tracking-wider text-[#556966] dark:border-[#282E2D] dark:bg-[#141717] dark:text-[#9AA8A5]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Teacher</th>
                  <th className="px-5 py-3.5 font-semibold">Subjects & Exam</th>
                  <th className="px-5 py-3.5 font-semibold">Rate</th>
                  <th className="px-5 py-3.5 font-semibold">Paid Students</th>
                  <th className="px-5 py-3.5 font-semibold">Meetings</th>
                  <th className="px-5 py-3.5 font-semibold">Last Login</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F2] dark:divide-[#242929]">
                {filtered.map((teacher) => (
                  <tr
                    key={teacher.id}
                    className="group hover:bg-[#F7FAF9]/75 dark:hover:bg-[#202424]/75"
                  >
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/teachers/${teacher.id}`}
                        className="font-semibold text-[#011338] group-hover:text-[#009984] dark:text-[#F1F5F4] dark:group-hover:text-[#3CD8C0]"
                      >
                        {teacher.full_name || "Unnamed Teacher"}
                      </Link>
                      <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                        {teacher.email}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        {(teacher.subjects && teacher.subjects.length > 0
                          ? teacher.subjects
                          : [teacher.target_exam || "PCMB"]
                        ).map((subj) => (
                          <StatusBadge key={subj} tone="teal">
                            {subj}
                          </StatusBadge>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs font-semibold tabular-nums">
                      {formatInr(teacher.hourly_rate ?? 700)}/hr
                    </td>
                    <td className="px-5 py-4 font-semibold tabular-nums">
                      {teacher.connected_students_count}
                    </td>
                    <td className="px-5 py-4 text-xs tabular-nums">
                      {teacher.total_meetings_count}
                    </td>
                    <td className="px-5 py-4 text-xs tabular-nums text-[#556966] dark:text-[#9AA8A5]">
                      {formatDateTime(teacher.last_login_at)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/teachers/${teacher.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DDE7E4] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#011338] transition hover:border-[#00B79E] hover:text-[#009984] dark:border-[#2C3332] dark:bg-[#191C1C] dark:text-[#F1F5F4] dark:hover:border-[#00B79E]"
                      >
                        <span>Inspect</span>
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

      {/* Add Teacher Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111313]/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-[#DDE7E4] bg-[#FFFFFF] p-6 shadow-editorial-hover dark:border-[#282E2D] dark:bg-[#191C1C]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#011338] dark:text-[#F1F5F4]">
                Add Teacher Mentor Profile
              </h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-lg p-1 text-[#556966] hover:bg-[#EEF4F2] dark:hover:bg-[#232727]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateTeacher} className="space-y-4">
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
                    placeholder="Dr. Arvind Verma"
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
                    placeholder="arvind.physics@gyavu.edu.in"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Phone / WhatsApp</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+91 9876543210"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>
                    Subjects (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.subjects}
                    onChange={(e) =>
                      setForm({ ...form, subjects: e.target.value })
                    }
                    placeholder="Physics, Mathematics"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Exam Track</label>
                  <input
                    type="text"
                    value={form.target_exam}
                    onChange={(e) =>
                      setForm({ ...form, target_exam: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Hourly Rate (₹)</label>
                  <input
                    type="number"
                    min={100}
                    value={form.hourly_rate}
                    onChange={(e) =>
                      setForm({ ...form, hourly_rate: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Experience (Yrs)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.experience_years}
                    onChange={(e) =>
                      setForm({ ...form, experience_years: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div>
                <label className={LABEL_CLASS}>Short Bio</label>
                <textarea
                  rows={2}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="IIT/IISER alumnus specializing in JEE Advanced Physics & Olympiads."
                  className={INPUT_CLASS}
                />
              </div>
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
                  {creating ? "Creating..." : "Create Teacher Profile"}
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
