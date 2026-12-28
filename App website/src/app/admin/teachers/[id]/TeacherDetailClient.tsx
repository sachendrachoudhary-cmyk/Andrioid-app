"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  Users,
  Video,
} from "lucide-react";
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

interface TeacherDetailResponse {
  teacher: {
    id: string;
    full_name: string;
    email: string;
    phone?: string | null;
    target_exam?: string | null;
    class_level?: string | null;
    plan_tier?: string;
    bio?: string | null;
    subjects?: string[];
    hourly_rate?: number;
    experience_years?: number;
    is_active?: boolean;
    notifications_enabled?: boolean;
    created_at?: string;
  };
  connectedStudents: Array<{
    id: string;
    student_id: string;
    student_name: string;
    student_email: string;
    student_exam: string;
    student_is_village: boolean;
    hours: number;
    final_amount: number;
    discount_code: string | null;
    payment_status: string;
    scheduled_at: string | null;
    meet_link: string | null;
    status: string;
  }>;
  meetings: Array<{
    id: string;
    student_id: string;
    student_name: string;
    student_email: string;
    title: string;
    scheduled_at: string;
    meet_link: string | null;
    notes: string | null;
    status: string;
  }>;
  activityLogs: Array<{
    id: string;
    email: string;
    action: string;
    created_at: string;
  }>;
  availableStudents: Array<{
    id: string;
    full_name: string;
    email: string;
  }>;
}

export function TeacherDetailClient({ teacherId }: { teacherId: string }) {
  const router = useRouter();
  const [data, setData] = useState<TeacherDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    target_exam: "",
    class_level: "",
    subjects: "",
    hourly_rate: "700",
    experience_years: "0",
    bio: "",
    plan_tier: "mentorship",
    is_active: true,
  });

  const [meetingForm, setMeetingForm] = useState({
    student_id: "",
    title: "Weekly Mentorship Check-in",
    scheduled_at: "",
    meet_link: "",
    notes: "",
  });
  const [addingMeeting, setAddingMeeting] = useState(false);

  const loadTeacher = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/teachers/${teacherId}`, {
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
          message: json.error || "Teacher profile not found.",
        });
        setData(null);
      } else {
        setData(json);
        const t = json.teacher;
        setForm({
          full_name: t.full_name ?? "",
          email: t.email ?? "",
          phone: t.phone ?? "",
          target_exam: t.target_exam ?? "",
          class_level: t.class_level ?? "",
          subjects: Array.isArray(t.subjects) ? t.subjects.join(", ") : "",
          hourly_rate: String(t.hourly_rate ?? 700),
          experience_years: String(t.experience_years ?? 0),
          bio: t.bio ?? "",
          plan_tier: t.plan_tier ?? "mentorship",
          is_active: t.is_active !== false,
        });
      }
    } catch {
      setToast({ type: "error", message: "Network error loading teacher." });
    } finally {
      setLoading(false);
    }
  }, [teacherId]);

  useEffect(() => {
    void loadTeacher();
  }, [loadTeacher]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/teachers/${teacherId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: form.full_name,
          email: form.email,
          phone: form.phone,
          target_exam: form.target_exam,
          class_level: form.class_level,
          subjects: form.subjects,
          hourly_rate: Number(form.hourly_rate || 700),
          experience_years: Number(form.experience_years || 0),
          bio: form.bio,
          plan_tier: form.plan_tier,
          is_active: form.is_active,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: json.error || "Failed to update teacher profile.",
        });
      } else {
        setToast({
          type: "success",
          message: "Teacher profile updated in Supabase.",
        });
        await loadTeacher();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleAddMeeting(e: React.FormEvent) {
    e.preventDefault();
    setAddingMeeting(true);
    try {
      const res = await fetch(`/api/admin/teachers/${teacherId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_meeting",
          student_id: meetingForm.student_id,
          title: meetingForm.title,
          scheduled_at: meetingForm.scheduled_at
            ? new Date(meetingForm.scheduled_at).toISOString()
            : undefined,
          meet_link: meetingForm.meet_link.trim() || undefined,
          notes: meetingForm.notes,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: json.error || "Could not schedule meeting.",
        });
      } else {
        setToast({
          type: "success",
          message: "Meeting & Google Meet link scheduled.",
        });
        setMeetingForm({
          student_id: "",
          title: "Weekly Mentorship Check-in",
          scheduled_at: "",
          meet_link: "",
          notes: "",
        });
        await loadTeacher();
      }
    } finally {
      setAddingMeeting(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/teachers/${teacherId}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: json.error || "Failed to delete teacher profile.",
        });
        setConfirmDelete(false);
      } else {
        router.replace("/admin/teachers");
        router.refresh();
      }
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <AdminCard className="p-10 text-center text-sm text-[#556966]">
        Loading teacher profile...
      </AdminCard>
    );
  }

  if (!data) {
    return (
      <AdminCard className="p-8 text-center">
        <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
          Teacher profile could not be loaded.
        </p>
        <Link href="/admin/teachers" className={`${SECONDARY_BTN_CLASS} mt-4`}>
          <ArrowLeft className="h-4 w-4" />
          Back to Teachers
        </Link>
      </AdminCard>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/teachers" className={SECONDARY_BTN_CLASS}>
          <ArrowLeft className="h-4 w-4" />
          <span>All Teachers</span>
        </Link>
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-500/20 dark:text-rose-300"
        >
          <Trash2 className="h-4 w-4" />
          <span>Delete Teacher</span>
        </button>
      </div>

      {/* Edit Profile Form + Connected Paid Students */}
      <div className="grid gap-6 lg:grid-cols-12">
        <AdminCard className="p-6 lg:col-span-5">
          <div className="mb-5 flex items-center gap-2.5">
            <Pencil className="h-5 w-5 text-[#00B79E]" />
            <div>
              <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                Edit Teacher Profile
              </h2>
              <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                Updates sync directly to Supabase{" "}
                <code>profiles</code>
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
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
                <label className={LABEL_CLASS}>Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>Subjects (comma-separated)</label>
              <input
                type="text"
                value={form.subjects}
                onChange={(e) => setForm({ ...form, subjects: e.target.value })}
                placeholder="Physics, Chemistry"
                className={INPUT_CLASS}
              />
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
                <label className={LABEL_CLASS}>Rate (₹/hr)</label>
                <input
                  type="number"
                  min={0}
                  value={form.hourly_rate}
                  onChange={(e) =>
                    setForm({ ...form, hourly_rate: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Exp (Yrs)</label>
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
              <label className={LABEL_CLASS}>Mentor Bio</label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm font-medium text-[#011338] dark:text-[#F1F5F4]">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.checked })
                }
                className="h-4 w-4 accent-[#00B79E]"
              />
              <span>Visible & Bookable for Student Mentorship</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className={`${PRIMARY_BTN_CLASS} w-full`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{saving ? "Saving Changes..." : "Save Teacher Profile"}</span>
            </button>
          </form>
        </AdminCard>

        <div className="space-y-6 lg:col-span-7">
          {/* Connected Paid Students */}
          <AdminCard className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#00B79E]" />
                <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                  Connected Paid Students ({data.connectedStudents.length})
                </h2>
              </div>
            </div>

            {data.connectedStudents.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DDE7E4] py-8 text-center text-xs text-[#556966] dark:border-[#2C3332]">
                No paid mentorship bookings connected to this teacher yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DDE7E4] text-[11px] uppercase tracking-wider text-[#556966] dark:border-[#282E2D]">
                      <th className="pb-2.5 pr-3 font-semibold">Student</th>
                      <th className="pb-2.5 pr-3 font-semibold">Hours / Paid</th>
                      <th className="pb-2.5 pr-3 font-semibold">Schedule</th>
                      <th className="pb-2.5 font-semibold">Meet</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF4F2] dark:divide-[#242929]">
                    {data.connectedStudents.map((b) => (
                      <tr key={b.id}>
                        <td className="py-3 pr-3">
                          <Link
                            href={`/admin/students/${b.student_id}`}
                            className="font-semibold text-[#011338] hover:text-[#009984] dark:text-[#F1F5F4]"
                          >
                            {b.student_name}
                          </Link>
                          <p className="text-[11px] text-[#556966]">
                            {b.student_exam || b.student_email}
                          </p>
                        </td>
                        <td className="py-3 pr-3 font-semibold tabular-nums">
                          {b.hours}h · {formatInr(b.final_amount)}
                        </td>
                        <td className="py-3 pr-3 tabular-nums text-[#556966] dark:text-[#9AA8A5]">
                          {formatDateTime(b.scheduled_at)}
                        </td>
                        <td className="py-3">
                          {b.meet_link ? (
                            <a
                              href={b.meet_link}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-[#009984] hover:underline"
                            >
                              <Video className="h-3.5 w-3.5" />
                              Join
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminCard>

          {/* Meeting Schedule & Google Meet Links */}
          <AdminCard className="p-6">
            <div className="mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[#00B79E]" />
              <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                Meeting Schedule & Google Meet Links ({data.meetings.length})
              </h2>
            </div>

            {data.meetings.length > 0 && (
              <div className="mb-5 space-y-2.5">
                {data.meetings.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-3.5 dark:border-[#2C3332] dark:bg-[#141717]"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#011338] dark:text-[#F1F5F4]">
                        {m.title}
                      </p>
                      <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                        With {m.student_name} · {formatDateTime(m.scheduled_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        tone={m.status === "completed" ? "emerald" : "teal"}
                      >
                        {m.status}
                      </StatusBadge>
                      {m.meet_link && (
                        <a
                          href={m.meet_link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#00B79E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#009984]"
                        >
                          <Video className="h-3.5 w-3.5" />
                          <span>Meet</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Schedule New Meeting Form */}
            <form
              onSubmit={handleAddMeeting}
              className="rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-4 dark:border-[#2C3332] dark:bg-[#141717]"
            >
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#425552] dark:text-[#9AA8A5]">
                Schedule New Meeting for This Teacher
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  required
                  value={meetingForm.student_id}
                  onChange={(e) =>
                    setMeetingForm({
                      ...meetingForm,
                      student_id: e.target.value,
                    })
                  }
                  className={INPUT_CLASS}
                >
                  <option value="">Select student...</option>
                  {data.availableStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.full_name} ({s.email})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={meetingForm.title}
                  onChange={(e) =>
                    setMeetingForm({ ...meetingForm, title: e.target.value })
                  }
                  placeholder="Session title"
                  className={INPUT_CLASS}
                />
                <input
                  type="datetime-local"
                  value={meetingForm.scheduled_at}
                  onChange={(e) =>
                    setMeetingForm({
                      ...meetingForm,
                      scheduled_at: e.target.value,
                    })
                  }
                  className={INPUT_CLASS}
                />
                <input
                  type="url"
                  value={meetingForm.meet_link}
                  onChange={(e) =>
                    setMeetingForm({
                      ...meetingForm,
                      meet_link: e.target.value,
                    })
                  }
                  placeholder="Google Meet URL (auto if blank)"
                  className={INPUT_CLASS}
                />
              </div>
              <button
                type="submit"
                disabled={addingMeeting}
                className={`${PRIMARY_BTN_CLASS} mt-3`}
              >
                <Plus className="h-4 w-4" />
                <span>
                  {addingMeeting ? "Scheduling..." : "Add Meeting & Meet Link"}
                </span>
              </button>
            </form>
          </AdminCard>

          {/* Activity Logs */}
          <AdminCard className="p-6">
            <div className="mb-3 flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#00B79E]" />
              <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                Teacher Activity & Login Logs
              </h2>
            </div>
            {data.activityLogs.length === 0 ? (
              <p className="text-xs text-[#556966]">
                No recent login activity logged for this teacher.
              </p>
            ) : (
              <div className="space-y-2">
                {data.activityLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between rounded-xl border border-[#EEF4F2] px-3.5 py-2 text-xs dark:border-[#242929]"
                  >
                    <StatusBadge
                      tone={log.action === "failed_login" ? "rose" : "emerald"}
                    >
                      {log.action}
                    </StatusBadge>
                    <span className="tabular-nums text-[#556966] dark:text-[#9AA8A5]">
                      {formatDateTime(log.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </div>
      </div>

      <ConfirmModal
        open={confirmDelete}
        title="Delete Teacher Profile?"
        description={`This permanently removes ${data.teacher.full_name} along with their mentorship linkages and scheduled meetings.`}
        confirmLabel="Delete Permanently"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
