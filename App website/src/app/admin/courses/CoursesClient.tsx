"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  AdminCard,
  ConfirmModal,
  INPUT_CLASS,
  LABEL_CLASS,
  MigrationNotice,
  PRIMARY_BTN_CLASS,
  SECONDARY_BTN_CLASS,
  StatusBadge,
  ToastBanner,
  type ToastState,
  formatInr,
  formatShortDate,
} from "../_components/ui";

interface SyllabusModule {
  title: string;
  topics: string;
  hours: number;
}

interface CourseItem {
  id: string;
  title: string;
  description: string;
  subject: string;
  exam_target: string;
  price: number;
  thumbnail_url: string | null;
  syllabus: SyllabusModule[];
  published_to_all: boolean;
  enrolled_student_ids: string[];
  enrolled_count: number;
  created_at: string;
}

interface StudentRosterItem {
  id: string;
  full_name: string;
  email: string;
  target_exam?: string | null;
  class_level?: string | null;
  is_village_student: boolean;
  plan_tier: string;
}

const SUBJECTS = ["Physics", "Chemistry", "Mathematics", "Biology", "PCMB Full"];
const EXAMS = [
  "Class 11",
  "Class 12",
  "JEE Main",
  "JEE Advanced",
  "NEET",
  "IISER",
  "NEST",
  "BSc-MSc Dual",
];

export function CoursesClient() {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [students, setStudents] = useState<StudentRosterItem[]>([]);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Course Builder Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Physics");
  const [examTarget, setExamTarget] = useState("JEE Main");
  const [price, setPrice] = useState("0");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [description, setDescription] = useState("");
  const [modules, setModules] = useState<SyllabusModule[]>([
    { title: "Module 1: Core NCERT Foundations", topics: "Concept derivations, laws, solved illustrations", hours: 8 },
  ]);

  // Publish Target Roster State
  const [publishToAll, setPublishToAll] = useState(false);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [rosterSearch, setRosterSearch] = useState("");

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<CourseItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/courses", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const data = await res.json();
      setMigrationRequired(Boolean(data.migrationRequired));
      setCourses(data.courses ?? []);
      setStudents(data.students ?? []);
    } catch {
      setToast({ type: "error", message: "Failed to load courses and students." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredRoster = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    return students.filter(
      (s) =>
        !q ||
        `${s.full_name} ${s.email} ${s.target_exam ?? ""} ${s.class_level ?? ""}`
          .toLowerCase()
          .includes(q)
    );
  }, [students, rosterSearch]);

  function toggleStudent(id: string) {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function selectAllFiltered() {
    const ids = new Set(selectedStudentIds);
    for (const s of filteredRoster) ids.add(s.id);
    setSelectedStudentIds(Array.from(ids));
  }

  function selectVillageStudents() {
    const ids = students
      .filter((s) => s.is_village_student)
      .map((s) => s.id);
    setSelectedStudentIds(ids);
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setSubject("Physics");
    setExamTarget("JEE Main");
    setPrice("0");
    setThumbnailUrl("");
    setDescription("");
    setModules([
      {
        title: "Module 1: Core NCERT Foundations",
        topics: "Concept derivations, laws, solved illustrations",
        hours: 8,
      },
    ]);
    setPublishToAll(false);
    setSelectedStudentIds([]);
  }

  function startEdit(course: CourseItem) {
    setEditingId(course.id);
    setTitle(course.title);
    setSubject(course.subject);
    setExamTarget(course.exam_target);
    setPrice(String(course.price ?? 0));
    setThumbnailUrl(course.thumbnail_url ?? "");
    setDescription(course.description ?? "");
    setModules(
      Array.isArray(course.syllabus) && course.syllabus.length > 0
        ? course.syllabus
        : [{ title: "Module 1", topics: "", hours: 6 }]
    );
    setPublishToAll(Boolean(course.published_to_all));
    setSelectedStudentIds(course.enrolled_student_ids ?? []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateModule(index: number, patch: Partial<SyllabusModule>) {
    setModules((prev) =>
      prev.map((m, i) => (i === index ? { ...m, ...patch } : m))
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setToast({ type: "error", message: "Course title is required." });
      return;
    }
    if (!publishToAll && selectedStudentIds.length === 0 && students.length > 0) {
      setToast({
        type: "info",
        message:
          "Course saved with 0 assigned students — check students or enable All Students to publish.",
      });
    }

    setSaving(true);
    try {
      const payload = {
        id: editingId ?? undefined,
        title: title.trim(),
        subject,
        exam_target: examTarget,
        price: Number(price || 0),
        thumbnail_url: thumbnailUrl.trim() || null,
        description: description.trim(),
        syllabus: modules.filter((m) => m.title.trim().length > 0),
        published_to_all: publishToAll,
        student_ids: publishToAll ? students.map((s) => s.id) : selectedStudentIds,
      };

      const res = await fetch("/api/admin/courses", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: data.error || "Failed to save and publish course.",
        });
      } else {
        const countLabel = publishToAll
          ? `all ${students.length} students`
          : `${selectedStudentIds.length} selected student(s)`;
        setToast({
          type: "success",
          message: editingId
            ? `Course updated and synced to ${countLabel}.`
            : `Course "${title}" published directly to ${countLabel}!`,
        });
        resetForm();
        await loadData();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/courses?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setToast({
          type: "success",
          message: `Deleted course "${deleteTarget.title}".`,
        });
        setDeleteTarget(null);
        await loadData();
      } else {
        const json = await res.json();
        setToast({
          type: "error",
          message: json.error || "Failed to delete course.",
        });
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <MigrationNotice visible={migrationRequired} />

      {/* Builder + Student Publisher Split */}
      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
        <AdminCard className="p-6 lg:col-span-7">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-5 w-5 text-[#00B79E]" />
              <div>
                <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                  {editingId ? "Edit Course & Syllabus" : "Create New Course"}
                </h2>
                <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                  Configure curriculum details, syllabus modules, and cover image
                </p>
              </div>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-rose-600 hover:underline"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Course Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. JEE Advanced Rotational Mechanics Mastery (2027)"
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={LABEL_CLASS}>Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>Exam Target</label>
                <select
                  value={examTarget}
                  onChange={(e) => setExamTarget(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {EXAMS.map((ex) => (
                    <option key={ex} value={ex}>
                      {ex}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>Price (₹, 0 = Free)</label>
                <input
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>
                Cover Image URL (Cloudinary or HTTPS)
              </label>
              <input
                type="url"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="https://res.cloudinary.com/..."
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>Course Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Clear overview of outcomes, PYQ coverage, and weekly study plan..."
                className={INPUT_CLASS}
              />
            </div>

            {/* Syllabus Modules */}
            <div className="space-y-3 rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-4 dark:border-[#2C3332] dark:bg-[#141717]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#425552] dark:text-[#9AA8A5]">
                  Syllabus Modules ({modules.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setModules((prev) => [
                      ...prev,
                      {
                        title: `Module ${prev.length + 1}: `,
                        topics: "",
                        hours: 4,
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#00B79E] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#009984]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Module
                </button>
              </div>

              {modules.map((mod, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#DDE7E4] bg-[#FFFFFF] p-3 dark:border-[#282E2D] dark:bg-[#191C1C]"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={mod.title}
                      onChange={(e) =>
                        updateModule(idx, { title: e.target.value })
                      }
                      placeholder="Module title"
                      className={`${INPUT_CLASS} py-2`}
                    />
                    <input
                      type="number"
                      min={1}
                      value={mod.hours}
                      onChange={(e) =>
                        updateModule(idx, { hours: Number(e.target.value || 1) })
                      }
                      className="w-20 rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] px-2.5 py-2 text-xs font-semibold dark:border-[#2C3332] dark:bg-[#141717]"
                      title="Hours"
                    />
                    {modules.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setModules((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-500/10"
                        aria-label="Remove module"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={mod.topics}
                    onChange={(e) =>
                      updateModule(idx, { topics: e.target.value })
                    }
                    placeholder="Key chapters / topics covered..."
                    className={`${INPUT_CLASS} mt-2 py-2 text-xs`}
                  />
                </div>
              ))}
            </div>
          </div>
        </AdminCard>

        {/* Right Column: Target Student Publisher Roster */}
        <AdminCard className="flex flex-col justify-between p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#00B79E]" />
                <div>
                  <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                    Publish to Student Dashboards
                  </h2>
                  <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                    Choose all students or multi-select specific profiles
                  </p>
                </div>
              </div>
              <StatusBadge tone="teal">
                {publishToAll
                  ? `All (${students.length})`
                  : `${selectedStudentIds.length} Selected`}
              </StatusBadge>
            </div>

            {/* Publish Mode Toggle */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPublishToAll(false)}
                className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                  !publishToAll
                    ? "border-[#00B79E] bg-[#E6F8F5] text-[#007D6C] dark:bg-[#00B79E]/15 dark:text-[#3EDAC2]"
                    : "border-[#DDE7E4] bg-[#F7FAF9] text-[#556966] dark:border-[#2C3332] dark:bg-[#141717] dark:text-[#9AA8A5]"
                }`}
              >
                Selected Students
              </button>
              <button
                type="button"
                onClick={() => setPublishToAll(true)}
                className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                  publishToAll
                    ? "border-[#00B79E] bg-[#E6F8F5] text-[#007D6C] dark:bg-[#00B79E]/15 dark:text-[#3EDAC2]"
                    : "border-[#DDE7E4] bg-[#F7FAF9] text-[#556966] dark:border-[#2C3332] dark:bg-[#141717] dark:text-[#9AA8A5]"
                }`}
              >
                All Students ({students.length})
              </button>
            </div>

            {!publishToAll && (
              <>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F827F]" />
                  <input
                    type="text"
                    value={rosterSearch}
                    onChange={(e) => setRosterSearch(e.target.value)}
                    placeholder="Filter student roster by name, exam, class..."
                    className={`${INPUT_CLASS} py-2 pl-9 text-xs`}
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={selectAllFiltered}
                    className="rounded-lg border border-[#DDE7E4] bg-[#F7FAF9] px-2.5 py-1 text-[11px] font-semibold text-[#011338] hover:border-[#00B79E] dark:border-[#2C3332] dark:bg-[#141717] dark:text-[#F1F5F4]"
                  >
                    Select All Filtered
                  </button>
                  <button
                    type="button"
                    onClick={selectVillageStudents}
                    className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300"
                  >
                    Select Village Students
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedStudentIds([])}
                    className="rounded-lg border border-[#DDE7E4] px-2.5 py-1 text-[11px] font-medium text-[#556966] dark:border-[#2C3332] dark:text-[#9AA8A5]"
                  >
                    Clear
                  </button>
                </div>

                <div className="max-h-80 space-y-1.5 overflow-y-auto rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-2.5 dark:border-[#2C3332] dark:bg-[#141717]">
                  {filteredRoster.length === 0 ? (
                    <p className="py-8 text-center text-xs text-[#556966]">
                      No student profiles available yet.
                    </p>
                  ) : (
                    filteredRoster.map((s) => {
                      const checked = selectedStudentIds.includes(s.id);
                      return (
                        <label
                          key={s.id}
                          className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                            checked
                              ? "border-[#00B79E]/40 bg-[#FFFFFF] dark:border-[#00B79E]/40 dark:bg-[#191C1C]"
                              : "border-transparent hover:bg-[#FFFFFF]/70 dark:hover:bg-[#191C1C]/70"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleStudent(s.id)}
                              className="h-4 w-4 shrink-0 accent-[#00B79E]"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#011338] dark:text-[#F1F5F4]">
                                {s.full_name || "Unnamed Student"}
                              </p>
                              <p className="truncate text-[11px] text-[#556966] dark:text-[#9AA8A5]">
                                {s.target_exam || "Exam"} · Class{" "}
                                {s.class_level || "—"}
                              </p>
                            </div>
                          </div>
                          {s.is_village_student && (
                            <StatusBadge tone="amber">Village</StatusBadge>
                          )}
                        </label>
                      );
                    })
                  )}
                </div>
              </>
            )}

            {publishToAll && (
              <div className="rounded-xl border border-[#00B79E]/30 bg-[#E6F8F5] p-4 text-xs leading-relaxed text-[#006F60] dark:bg-[#00B79E]/15 dark:text-[#3EDAC2]">
                <p className="font-semibold">Global Student Broadcast Active</p>
                <p className="mt-1">
                  This course will immediately appear on EVERY student dashboard
                  ({students.length} current students plus future sign-ups) and
                  dispatch an instant push/in-app notification.
                </p>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className={`${PRIMARY_BTN_CLASS} mt-5 w-full py-3`}
          >
            <Send className="h-4 w-4" />
            <span>
              {saving
                ? "Publishing Course..."
                : editingId
                  ? "Save & Sync Course to Students"
                  : publishToAll
                    ? "Create & Publish to All Students"
                    : `Create & Publish to ${selectedStudentIds.length} Selected Student(s)`}
            </span>
          </button>
        </AdminCard>
      </form>

      {/* Published Courses List */}
      <AdminCard className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
              Published Courses Catalog ({courses.length})
            </h2>
            <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
              Edit syllabus, modify student dashboard access, or remove courses
            </p>
          </div>
          <button
            type="button"
            onClick={loadData}
            className={SECONDARY_BTN_CLASS}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {courses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DDE7E4] py-10 text-center text-xs text-[#556966] dark:border-[#2C3332]">
            No courses published yet. Use the Course Builder above to create and
            push your first course to students.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {courses.map((course) => (
              <div
                key={course.id}
                className="flex flex-col justify-between rounded-2xl border border-[#DDE7E4] bg-[#F7FAF9] p-4 dark:border-[#2C3332] dark:bg-[#141717]"
              >
                <div>
                  {course.thumbnail_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={course.thumbnail_url}
                      alt={course.title}
                      className="mb-3 h-32 w-full rounded-xl object-cover"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge tone="teal">{course.subject}</StatusBadge>
                    <StatusBadge tone="neutral">{course.exam_target}</StatusBadge>
                    <StatusBadge
                      tone={course.published_to_all ? "emerald" : "amber"}
                    >
                      {course.published_to_all
                        ? "All Students"
                        : `${course.enrolled_count} Selected`}
                    </StatusBadge>
                  </div>
                  <h3 className="mt-2.5 font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                    {course.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#556966] dark:text-[#9AA8A5]">
                    {course.description || "Structured exam-aligned course."}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-bold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
                      {course.price > 0 ? formatInr(course.price) : "Free"}
                    </span>
                    <span className="text-[#556966] dark:text-[#9AA8A5]">
                      {Array.isArray(course.syllabus) ? course.syllabus.length : 0}{" "}
                      modules · {formatShortDate(course.created_at)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-[#DDE7E4] pt-3 dark:border-[#282E2D]">
                  <button
                    type="button"
                    onClick={() => startEdit(course)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DDE7E4] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#011338] hover:border-[#00B79E] dark:border-[#2C3332] dark:bg-[#191C1C] dark:text-[#F1F5F4]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit / Manage Students</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(course)}
                    className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-2 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                    aria-label="Delete course"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Course?"
        description={`Delete "${deleteTarget?.title}" and remove its student enrollments?`}
        confirmLabel="Delete Course"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
