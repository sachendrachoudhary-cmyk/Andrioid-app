"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Copy,
  ExternalLink,
  GraduationCap,
  Link2,
  Plus,
  RefreshCw,
  Search,
  UserCheck,
  Users,
  Video,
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
  formatShortDate,
} from "../_components/ui";

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: "student" | "teacher" | "parent";
  phone?: string | null;
  target_exam?: string | null;
  class_level?: string | null;
  is_village_student?: boolean;
  plan_tier?: string;
  parent_whatsapp?: string | null;
  parent_email?: string | null;
  linked_student_id?: string | null;
  linked_student_name?: string | null;
  linked_student_email?: string | null;
  linked_student_exam?: string | null;
  created_at?: string;
}

interface LinkageItem {
  id: string;
  source: "booking" | "meeting";
  student_id: string;
  student_name: string;
  student_email: string;
  student_exam: string;
  student_class: string;
  teacher_id: string;
  teacher_name: string;
  teacher_email: string;
  hours: number;
  final_amount: number;
  discount_code: string | null;
  payment_status: string;
  status: string;
  scheduled_at: string | null;
  meet_link: string | null;
  meeting_title: string;
  created_at: string;
}

type TabKey = "linkage" | "students" | "teachers" | "parents";

export function UsersClient() {
  const [tab, setTab] = useState<TabKey>("linkage");
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [teachers, setTeachers] = useState<UserProfile[]>([]);
  const [parents, setParents] = useState<UserProfile[]>([]);
  const [linkages, setLinkages] = useState<LinkageItem[]>([]);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<ToastState | null>(null);

  // Create Student <-> Teacher linkage modal
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [savingLink, setSavingLink] = useState(false);
  const [linkForm, setLinkForm] = useState({
    student_id: "",
    teacher_id: "",
    title: "1-on-1 Paid Mentorship & Doubt Clearing",
    hours: "1",
    final_amount: "700",
    scheduled_at: "",
    meet_link: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const data = await res.json();
      setMigrationRequired(Boolean(data.migrationRequired));
      setStudents(data.students ?? []);
      setTeachers(data.teachers ?? []);
      setParents(data.parents ?? []);
      setLinkages(data.linkages ?? []);
    } catch {
      setToast({ type: "error", message: "Failed to load users and linkages." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const query = search.trim().toLowerCase();

  const filteredStudents = useMemo(
    () =>
      students.filter(
        (s) =>
          !query ||
          `${s.full_name} ${s.email} ${s.target_exam ?? ""} ${s.class_level ?? ""}`
            .toLowerCase()
            .includes(query)
      ),
    [students, query]
  );

  const filteredTeachers = useMemo(
    () =>
      teachers.filter(
        (t) =>
          !query ||
          `${t.full_name} ${t.email} ${t.phone ?? ""} ${t.target_exam ?? ""}`
            .toLowerCase()
            .includes(query)
      ),
    [teachers, query]
  );

  const filteredParents = useMemo(
    () =>
      parents.filter(
        (p) =>
          !query ||
          `${p.full_name} ${p.email} ${p.linked_student_name ?? ""} ${p.phone ?? ""}`
            .toLowerCase()
            .includes(query)
      ),
    [parents, query]
  );

  const filteredLinkages = useMemo(
    () =>
      linkages.filter(
        (l) =>
          !query ||
          `${l.student_name} ${l.student_email} ${l.teacher_name} ${l.teacher_email} ${l.meeting_title} ${l.meet_link ?? ""}`
            .toLowerCase()
            .includes(query)
      ),
    [linkages, query]
  );

  async function handleCreateLinkage(e: React.FormEvent) {
    e.preventDefault();
    setSavingLink(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_linkage",
          student_id: linkForm.student_id,
          teacher_id: linkForm.teacher_id,
          title: linkForm.title,
          hours: Number(linkForm.hours || 1),
          final_amount: Number(linkForm.final_amount || 700),
          scheduled_at: linkForm.scheduled_at
            ? new Date(linkForm.scheduled_at).toISOString()
            : undefined,
          meet_link: linkForm.meet_link.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: json.error || "Could not create Student ↔ Teacher linkage.",
        });
      } else {
        setToast({
          type: "success",
          message:
            "Student ↔ Teacher mentorship session linked and both users notified.",
        });
        setShowLinkModal(false);
        setLinkForm({
          student_id: "",
          teacher_id: "",
          title: "1-on-1 Paid Mentorship & Doubt Clearing",
          hours: "1",
          final_amount: "700",
          scheduled_at: "",
          meet_link: "",
        });
        await loadData();
      }
    } finally {
      setSavingLink(false);
    }
  }

  function copyMeet(link: string) {
    navigator.clipboard?.writeText(link);
    setToast({ type: "success", message: "Google Meet link copied." });
  }

  const tabs: Array<{
    key: TabKey;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      key: "linkage",
      label: "Student ↔ Teacher Linkage",
      count: linkages.length,
      icon: Link2,
    },
    {
      key: "students",
      label: "Students",
      count: students.length,
      icon: GraduationCap,
    },
    {
      key: "teachers",
      label: "Teachers",
      count: teachers.length,
      icon: UserCheck,
    },
    { key: "parents", label: "Parents", count: parents.length, icon: Users },
  ];

  return (
    <div className="space-y-6">
      <MigrationNotice visible={migrationRequired} />

      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "border-[#00B79E] bg-[#00B79E] text-white"
                    : "border-[#DDE7E4] bg-[#FFFFFF] text-[#3F5350] hover:bg-[#F7FAF9] dark:border-[#2C3332] dark:bg-[#191C1C] dark:text-[#A5B4B1] dark:hover:bg-[#232727]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-[#EEF4F2] text-[#011338] dark:bg-[#242929] dark:text-[#F1F5F4]"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowLinkModal(true)}
            className={PRIMARY_BTN_CLASS}
          >
            <Plus className="h-4 w-4" />
            <span>Link Student & Teacher</span>
          </button>
          <button
            type="button"
            onClick={loadData}
            className={SECONDARY_BTN_CLASS}
            aria-label="Refresh users"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <AdminCard className="p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F827F]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, exam, teacher, or Meet link..."
            className={`${INPUT_CLASS} pl-10`}
          />
        </div>
      </AdminCard>

      {/* Tab Content */}
      <AdminCard className="overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#556966] dark:text-[#9AA8A5]">
            Loading live user directory...
          </div>
        ) : tab === "linkage" ? (
          filteredLinkages.length === 0 ? (
            <div className="p-12 text-center">
              <Link2 className="mx-auto h-8 w-8 text-[#00B79E]" />
              <p className="mt-3 font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                No Student ↔ Teacher linkages yet
              </p>
              <p className="mt-1 text-xs text-[#556966] dark:text-[#9AA8A5]">
                Paid mentorship bookings and scheduled Google Meet sessions
                appear here automatically.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#DDE7E4] bg-[#F7FAF9] text-xs uppercase tracking-wider text-[#556966] dark:border-[#282E2D] dark:bg-[#141717] dark:text-[#9AA8A5]">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Student</th>
                    <th className="px-5 py-3.5 font-semibold">Connected Teacher</th>
                    <th className="px-5 py-3.5 font-semibold">Mentorship Plan</th>
                    <th className="px-5 py-3.5 font-semibold">Scheduled Time</th>
                    <th className="px-5 py-3.5 font-semibold">Google Meet Link</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F2] dark:divide-[#242929]">
                  {filteredLinkages.map((link) => (
                    <tr
                      key={link.id}
                      className="hover:bg-[#F7FAF9]/70 dark:hover:bg-[#202424]/70"
                    >
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/students/${link.student_id}`}
                          className="font-semibold text-[#011338] hover:text-[#009984] dark:text-[#F1F5F4] dark:hover:text-[#3CD8C0]"
                        >
                          {link.student_name}
                        </Link>
                        <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                          {link.student_email}
                        </p>
                        {link.student_exam && (
                          <span className="mt-1 inline-block text-[11px] font-medium text-[#009984] dark:text-[#3CD8C0]">
                            {link.student_exam} · Class {link.student_class || "—"}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/teachers/${link.teacher_id}`}
                          className="font-semibold text-[#011338] hover:text-[#009984] dark:text-[#F1F5F4] dark:hover:text-[#3CD8C0]"
                        >
                          {link.teacher_name}
                        </Link>
                        <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                          {link.teacher_email}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
                          {formatInr(link.final_amount)} · {link.hours} hr
                          {link.hours > 1 ? "s" : ""}
                        </p>
                        <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                          {link.meeting_title}
                        </p>
                        {link.discount_code && (
                          <StatusBadge tone="amber">
                            Code: {link.discount_code}
                          </StatusBadge>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs tabular-nums text-[#011338] dark:text-[#F1F5F4]">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#00B79E]" />
                          <span>{formatDateTime(link.scheduled_at)}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {link.meet_link ? (
                          <div className="flex items-center gap-2">
                            <a
                              href={link.meet_link}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#00B79E]/35 bg-[#E6F8F5] px-2.5 py-1.5 text-xs font-semibold text-[#007D6C] hover:bg-[#00B79E] hover:text-white dark:bg-[#00B79E]/15 dark:text-[#3CD8C0]"
                            >
                              <Video className="h-3.5 w-3.5" />
                              <span>Join Meet</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                            <button
                              type="button"
                              onClick={() => copyMeet(link.meet_link!)}
                              className="rounded-lg border border-[#DDE7E4] p-1.5 text-[#556966] hover:text-[#011338] dark:border-[#2C3332] dark:text-[#9AA8A5]"
                              title="Copy Meet URL"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-[#6B7E7B]">
                            Pending link
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-1">
                          <StatusBadge
                            tone={
                              link.payment_status === "paid"
                                ? "emerald"
                                : link.payment_status === "failed"
                                  ? "rose"
                                  : "amber"
                            }
                          >
                            {link.payment_status}
                          </StatusBadge>
                          <span className="text-[11px] capitalize text-[#556966] dark:text-[#9AA8A5]">
                            {link.status}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : tab === "students" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#DDE7E4] bg-[#F7FAF9] text-xs uppercase tracking-wider text-[#556966] dark:border-[#282E2D] dark:bg-[#141717] dark:text-[#9AA8A5]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Student</th>
                  <th className="px-5 py-3.5 font-semibold">Target Exam</th>
                  <th className="px-5 py-3.5 font-semibold">Class</th>
                  <th className="px-5 py-3.5 font-semibold">Plan & Flag</th>
                  <th className="px-5 py-3.5 font-semibold">Joined</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F2] dark:divide-[#242929]">
                {filteredStudents.map((s) => (
                  <tr
                    key={s.id}
                    className="hover:bg-[#F7FAF9]/70 dark:hover:bg-[#202424]/70"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#011338] dark:text-[#F1F5F4]">
                        {s.full_name || "Unnamed Student"}
                      </p>
                      <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                        {s.email}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium">
                      {s.target_exam || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      Class {s.class_level || "—"}
                    </td>
                    <td className="px-5 py-3.5">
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
                    <td className="px-5 py-3.5 text-xs tabular-nums text-[#556966] dark:text-[#9AA8A5]">
                      {formatShortDate(s.created_at)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/admin/students/${s.id}`}
                        className="text-xs font-semibold text-[#009984] hover:underline dark:text-[#3CD8C0]"
                      >
                        Manage Profile →
                      </Link>
                    </td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-xs text-[#556966]"
                    >
                      No student records matched your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : tab === "teachers" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#DDE7E4] bg-[#F7FAF9] text-xs uppercase tracking-wider text-[#556966] dark:border-[#282E2D] dark:bg-[#141717] dark:text-[#9AA8A5]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Teacher / Mentor</th>
                  <th className="px-5 py-3.5 font-semibold">Phone</th>
                  <th className="px-5 py-3.5 font-semibold">Specialization</th>
                  <th className="px-5 py-3.5 font-semibold">Joined</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F2] dark:divide-[#242929]">
                {filteredTeachers.map((t) => (
                  <tr
                    key={t.id}
                    className="hover:bg-[#F7FAF9]/70 dark:hover:bg-[#202424]/70"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#011338] dark:text-[#F1F5F4]">
                        {t.full_name || "Unnamed Teacher"}
                      </p>
                      <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                        {t.email}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs tabular-nums">
                      {t.phone || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      {t.target_exam || "PCMB Mentor"}
                    </td>
                    <td className="px-5 py-3.5 text-xs tabular-nums text-[#556966] dark:text-[#9AA8A5]">
                      {formatShortDate(t.created_at)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/admin/teachers/${t.id}`}
                        className="text-xs font-semibold text-[#009984] hover:underline dark:text-[#3CD8C0]"
                      >
                        Manage Profile →
                      </Link>
                    </td>
                  </tr>
                ))}
                {filteredTeachers.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-10 text-center text-xs text-[#556966]"
                    >
                      No teacher records matched your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#DDE7E4] bg-[#F7FAF9] text-xs uppercase tracking-wider text-[#556966] dark:border-[#282E2D] dark:bg-[#141717] dark:text-[#9AA8A5]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Parent Account</th>
                  <th className="px-5 py-3.5 font-semibold">WhatsApp / Phone</th>
                  <th className="px-5 py-3.5 font-semibold">Linked Student</th>
                  <th className="px-5 py-3.5 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F2] dark:divide-[#242929]">
                {filteredParents.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-[#F7FAF9]/70 dark:hover:bg-[#202424]/70"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#011338] dark:text-[#F1F5F4]">
                        {p.full_name || "Parent Account"}
                      </p>
                      <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                        {p.email}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs tabular-nums">
                      {p.phone || p.parent_whatsapp || "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      {p.linked_student_id ? (
                        <Link
                          href={`/admin/students/${p.linked_student_id}`}
                          className="text-xs font-semibold text-[#009984] hover:underline dark:text-[#3CD8C0]"
                        >
                          {p.linked_student_name || "View Linked Student"} (
                          {p.linked_student_exam || "Student"})
                        </Link>
                      ) : (
                        <span className="text-xs text-[#6B7E7B]">
                          Not linked yet
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs tabular-nums text-[#556966] dark:text-[#9AA8A5]">
                      {formatShortDate(p.created_at)}
                    </td>
                  </tr>
                ))}
                {filteredParents.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-10 text-center text-xs text-[#556966]"
                    >
                      No parent accounts found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      {/* Link Student & Teacher Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111313]/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-[#DDE7E4] bg-[#FFFFFF] p-6 shadow-editorial-hover dark:border-[#282E2D] dark:bg-[#191C1C]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#011338] dark:text-[#F1F5F4]">
                Link Student ↔ Teacher Mentorship
              </h3>
              <button
                type="button"
                onClick={() => setShowLinkModal(false)}
                className="rounded-lg p-1 text-[#556966] hover:bg-[#EEF4F2] dark:hover:bg-[#232727]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateLinkage} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Select Student</label>
                  <select
                    required
                    value={linkForm.student_id}
                    onChange={(e) =>
                      setLinkForm({ ...linkForm, student_id: e.target.value })
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">Choose student...</option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.full_name} ({s.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Select Teacher</label>
                  <select
                    required
                    value={linkForm.teacher_id}
                    onChange={(e) =>
                      setLinkForm({ ...linkForm, teacher_id: e.target.value })
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">Choose teacher...</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.full_name} ({t.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Session Title</label>
                <input
                  type="text"
                  required
                  value={linkForm.title}
                  onChange={(e) =>
                    setLinkForm({ ...linkForm, title: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Hours</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={linkForm.hours}
                    onChange={(e) => {
                      const hrs = Number(e.target.value || 1);
                      setLinkForm({
                        ...linkForm,
                        hours: e.target.value,
                        final_amount: String(hrs * 700),
                      });
                    }}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Paid Amount (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={linkForm.final_amount}
                    onChange={(e) =>
                      setLinkForm({ ...linkForm, final_amount: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Scheduled Time</label>
                  <input
                    type="datetime-local"
                    value={linkForm.scheduled_at}
                    onChange={(e) =>
                      setLinkForm({ ...linkForm, scheduled_at: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>
                  Google Meet Link (leave blank to auto-generate)
                </label>
                <input
                  type="url"
                  placeholder="https://meet.google.com/xxx-yyyy-zzz"
                  value={linkForm.meet_link}
                  onChange={(e) =>
                    setLinkForm({ ...linkForm, meet_link: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLinkModal(false)}
                  className={SECONDARY_BTN_CLASS}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingLink}
                  className={PRIMARY_BTN_CLASS}
                >
                  {savingLink ? "Linking..." : "Save Linkage & Notify"}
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
