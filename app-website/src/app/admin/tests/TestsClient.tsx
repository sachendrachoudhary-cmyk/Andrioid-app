"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileText,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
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
  MigrationNotice,
  PRIMARY_BTN_CLASS,
  SECONDARY_BTN_CLASS,
  StatusBadge,
  ToastBanner,
  type ToastState,
  formatDateTime,
} from "../_components/ui";

interface TestQuestion {
  id: string;
  subject: string;
  chapter_name: string;
  question_text: string;
  options: [string, string, string, string];
  correct_index: number;
  marks: number;
  negative_marks: number;
  explanation?: string;
}

interface LiveTestRecord {
  id: string;
  title: string;
  scheduled_at: string;
  duration_minutes: number;
  total_marks: number;
  questions: TestQuestion[];
  is_weekly_sunday: boolean;
  question_count: number;
  attempt_count: number;
  avg_score: number;
  highest_score: number;
}

interface AttemptRecord {
  id: string;
  test_id: string;
  test_title: string;
  test_questions: TestQuestion[];
  student_id: string;
  student_name: string;
  student_email: string;
  student_exam: string;
  student_class: string;
  student_is_village: boolean;
  personalized_chapters: string[];
  answers: Record<string, unknown>;
  score: number;
  max_score: number;
  national_rank: number;
  percentile: number;
  recommend_mentorship: boolean;
  teacher_feedback?: string;
  checked_by_admin?: boolean;
  submitted_at: string;
}

function getNextSundayNoonIstLocal(): string {
  const now = new Date();
  const daysUntilSunday = (7 - now.getDay()) % 7 || 7;
  const next = new Date(now);
  next.setDate(now.getDate() + daysUntilSunday);
  next.setHours(12, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}T12:00`;
}

const SAMPLE_JSON_QUESTIONS: TestQuestion[] = [
  {
    id: "q-1",
    subject: "Physics",
    chapter_name: "Electrostatics",
    question_text:
      "The electric flux through a closed Gaussian surface enclosing a charge q in vacuum is:",
    options: ["q / ε₀", "q · ε₀", "2q / ε₀", "Zero"],
    correct_index: 0,
    marks: 4,
    negative_marks: 1,
    explanation: "By Gauss's Law, Φ = q_enclosed / ε₀.",
  },
  {
    id: "q-2",
    subject: "Chemistry",
    chapter_name: "Chemical Kinetics",
    question_text:
      "For a first-order reaction, the half-life t₁/₂ is independent of:",
    options: [
      "Rate constant k",
      "Temperature",
      "Initial concentration [A]₀",
      "Catalyst presence",
    ],
    correct_index: 2,
    marks: 4,
    negative_marks: 1,
    explanation: "For first-order kinetics, t₁/₂ = ln(2)/k, independent of [A]₀.",
  },
  {
    id: "q-3",
    subject: "Mathematics",
    chapter_name: "Definite Integrals",
    question_text: "Evaluate ∫₀^(π/2) [sin(x) / (sin(x) + cos(x))] dx:",
    options: ["π / 2", "π / 4", "π / 8", "1"],
    correct_index: 1,
    marks: 4,
    negative_marks: 1,
    explanation: "Using King's property f(a+b-x), 2I = π/2 ⇒ I = π/4.",
  },
  {
    id: "q-4",
    subject: "Biology",
    chapter_name: "Molecular Basis of Inheritance",
    question_text: "Which enzyme synthesizes RNA from a DNA template during transcription?",
    options: [
      "DNA Polymerase III",
      "DNA Ligase",
      "RNA Polymerase",
      "Reverse Transcriptase",
    ],
    correct_index: 2,
    marks: 4,
    negative_marks: 1,
    explanation: "DNA-dependent RNA polymerase catalyzes transcription.",
  },
];

function createBlankQuestion(index: number): TestQuestion {
  return {
    id: `q-${index + 1}`,
    subject: "Physics",
    chapter_name: "",
    question_text: "",
    options: ["", "", "", ""],
    correct_index: 0,
    marks: 4,
    negative_marks: 1,
    explanation: "",
  };
}

export function TestsClient() {
  const [activeTab, setActiveTab] = useState<"upload" | "analytics">("analytics");
  const [tests, setTests] = useState<LiveTestRecord[]>([]);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Tab 1: Test Upload / Creator state
  const [title, setTitle] = useState("Sunday All-India Live Test — Week ");
  const [scheduledAt, setScheduledAt] = useState(getNextSundayNoonIstLocal);
  const [durationMinutes, setDurationMinutes] = useState("90");
  const [totalMarks, setTotalMarks] = useState("100");
  const [isWeeklySunday, setIsWeeklySunday] = useState(true);
  const [notifyStudents, setNotifyStudents] = useState(true);
  const [inputMode, setInputMode] = useState<"builder" | "json">("builder");
  const [questions, setQuestions] = useState<TestQuestion[]>([
    ...SAMPLE_JSON_QUESTIONS,
  ]);
  const [jsonInput, setJsonInput] = useState(() =>
    JSON.stringify(SAMPLE_JSON_QUESTIONS, null, 2)
  );
  const [uploading, setUploading] = useState(false);

  // Tab 2: Analytics & Paper Checking Modal state
  const [selectedTestId, setSelectedTestId] = useState<string>("ALL");
  const [studentSearch, setStudentSearch] = useState("");
  const [inspectAttempt, setInspectAttempt] = useState<AttemptRecord | null>(
    null
  );
  const [manualScore, setManualScore] = useState("0");
  const [examinerRemarks, setExaminerRemarks] = useState("");
  const [manualOverrides, setManualOverrides] = useState<Record<string, number>>(
    {}
  );
  const [gradingBusy, setGradingBusy] = useState(false);

  // Delete test confirmation
  const [deleteTarget, setDeleteTarget] = useState<LiveTestRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/tests", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const data = await res.json();
      setMigrationRequired(Boolean(data.migrationRequired));
      setTests(data.tests ?? []);
      setAttempts(data.attempts ?? []);
    } catch {
      setToast({ type: "error", message: "Failed to load All-India tests." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function updateQuestion(idx: number, patch: Partial<TestQuestion>) {
    setQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, ...patch } : q))
    );
  }

  function updateOption(qIdx: number, optIdx: number, value: string) {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const nextOpts = [...q.options] as [string, string, string, string];
        nextOpts[optIdx] = value;
        return { ...q, options: nextOpts };
      })
    );
  }

  function importJsonToBuilder() {
    try {
      const parsed = JSON.parse(jsonInput);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        setToast({
          type: "error",
          message: "JSON must be a non-empty array of MCQ question objects.",
        });
        return;
      }
      setQuestions(parsed);
      setInputMode("builder");
      setToast({
        type: "success",
        message: `Loaded ${parsed.length} questions into structured MCQ builder.`,
      });
    } catch {
      setToast({
        type: "error",
        message: "Invalid JSON syntax. Please check commas and brackets.",
      });
    }
  }

  async function handlePublishTest(e: React.FormEvent) {
    e.preventDefault();
    let finalQuestions = questions;
    if (inputMode === "json") {
      try {
        finalQuestions = JSON.parse(jsonInput);
      } catch {
        setToast({
          type: "error",
          message: "JSON contains syntax errors. Fix before publishing.",
        });
        return;
      }
    }

    const validQuestions = finalQuestions.filter(
      (q) => q.question_text && q.question_text.trim().length > 0
    );
    if (validQuestions.length === 0) {
      setToast({
        type: "error",
        message: "Add at least one complete MCQ question before publishing.",
      });
      return;
    }

    setUploading(true);
    try {
      const res = await fetch("/api/admin/tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          scheduled_at: scheduledAt
            ? new Date(scheduledAt).toISOString()
            : new Date().toISOString(),
          duration_minutes: Number(durationMinutes || 90),
          total_marks: Number(totalMarks || 100),
          is_weekly_sunday: isWeeklySunday,
          notify_students: notifyStudents,
          questions: validQuestions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: data.error || "Failed to publish All-India test.",
        });
      } else {
        setToast({
          type: "success",
          message: `Published "${title}" (${validQuestions.length} MCQs) to all student dashboards (${data.notifiedCount} notified)!`,
        });
        await loadData();
        setActiveTab("analytics");
      }
    } finally {
      setUploading(false);
    }
  }

  function openPaperChecker(attempt: AttemptRecord) {
    setInspectAttempt(attempt);
    setManualScore(String(attempt.score ?? 0));
    const ansObj = (attempt.answers ?? {}) as Record<string, unknown>;
    setExaminerRemarks(
      attempt.teacher_feedback ||
        String(ansObj.examiner_remarks ?? "")
    );
    const existingOverrides = (ansObj.manual_overrides ?? {}) as Record<
      string,
      number
    >;
    setManualOverrides(existingOverrides);
  }

  async function runGrading(mode: "auto_regrade" | "manual") {
    if (!inspectAttempt) return;
    setGradingBusy(true);
    try {
      const res = await fetch("/api/admin/tests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "grade_attempt",
          attempt_id: inspectAttempt.id,
          mode,
          score: Number(manualScore || 0),
          manual_overrides: manualOverrides,
          examiner_remarks: examinerRemarks,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: json.error || "Paper checking failed.",
        });
      } else {
        setToast({
          type: "success",
          message:
            mode === "auto_regrade"
              ? `Auto-checked against answer key! Updated score: ${json.attempt?.score}/100 & recalculated national ranks.`
              : `Saved manual paper grade (${json.attempt?.score}/100) & recalculated national ranks!`,
        });
        setInspectAttempt(null);
        await loadData();
      }
    } finally {
      setGradingBusy(false);
    }
  }

  async function handleDeleteTest() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/tests?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setToast({
          type: "success",
          message: `Deleted test "${deleteTarget.title}".`,
        });
        setDeleteTarget(null);
        await loadData();
      }
    } finally {
      setDeleting(false);
    }
  }

  const filteredAttempts = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return attempts.filter((a) => {
      if (selectedTestId !== "ALL" && a.test_id !== selectedTestId) return false;
      if (
        q &&
        !`${a.student_name} ${a.student_email} ${a.test_title} ${a.student_exam}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [attempts, selectedTestId, studentSearch]);

  const analyticsStats = useMemo(() => {
    const count = filteredAttempts.length;
    if (count === 0) {
      return {
        participants: 0,
        meanScore: 0,
        topScore: 0,
        needMentorship: 0,
        histogram: [
          { band: "0–25", students: 0 },
          { band: "26–50", students: 0 },
          { band: "51–75", students: 0 },
          { band: "76–100", students: 0 },
        ],
      };
    }
    const scores = filteredAttempts.map((a) => Number(a.score ?? 0));
    const sum = scores.reduce((acc, v) => acc + v, 0);
    const b1 = scores.filter((s) => s <= 25).length;
    const b2 = scores.filter((s) => s > 25 && s <= 50).length;
    const b3 = scores.filter((s) => s > 50 && s <= 75).length;
    const b4 = scores.filter((s) => s > 75).length;
    return {
      participants: count,
      meanScore: Number((sum / count).toFixed(1)),
      topScore: Math.max(...scores),
      needMentorship: scores.filter((s) => s < 50).length,
      histogram: [
        { band: "0–25", students: b1 },
        { band: "26–50", students: b2 },
        { band: "51–75", students: b3 },
        { band: "76–100", students: b4 },
      ],
    };
  }, [filteredAttempts]);

  const builderTotalMarks = questions.reduce(
    (sum, q) => sum + Number(q.marks || 0),
    0
  );

  function extractStudentResponses(attempt: AttemptRecord): Record<string, number> {
    const raw = (attempt.answers ?? {}) as Record<string, unknown>;
    const source = (
      raw.responses && typeof raw.responses === "object" ? raw.responses : raw
    ) as Record<string, unknown>;
    const result: Record<string, number> = {};
    for (const [k, v] of Object.entries(source)) {
      if (typeof v === "number") result[k] = v;
      else if (typeof v === "string" && v !== "" && !Number.isNaN(Number(v))) {
        result[k] = Number(v);
      }
    }
    return result;
  }

  return (
    <div className="space-y-6">
      <MigrationNotice visible={migrationRequired} />

      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("analytics")}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              activeTab === "analytics"
                ? "border-[#00B79E] bg-[#00B79E] text-white"
                : "border-[#DDE7E4] bg-[#FFFFFF] text-[#3F5350] hover:bg-[#F7FAF9] dark:border-[#2C3332] dark:bg-[#191C1C] dark:text-[#A5B4B1]"
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>All-India Test Analytics & Paper Checking</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("upload")}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              activeTab === "upload"
                ? "border-[#00B79E] bg-[#00B79E] text-white"
                : "border-[#DDE7E4] bg-[#FFFFFF] text-[#3F5350] hover:bg-[#F7FAF9] dark:border-[#2C3332] dark:bg-[#191C1C] dark:text-[#A5B4B1]"
            }`}
          >
            <Upload className="h-4 w-4" />
            <span>Upload / Create 100-Mark Test</span>
          </button>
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

      {/* TAB 1: UPLOAD / CREATE TEST */}
      {activeTab === "upload" && (
        <div className="space-y-6">
          <AdminCard className="p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ClipboardCheck className="h-5 w-5 text-[#00B79E]" />
                <div>
                  <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                    Create 100-Mark Sunday All-India Test
                  </h2>
                  <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                    Publishes directly to all Student Dashboards with Sunday
                    12:00 PM IST scheduling
                  </p>
                </div>
              </div>
              <StatusBadge tone="teal">
                {questions.length} MCQs · {builderTotalMarks} Marks Configured
              </StatusBadge>
            </div>

            <form onSubmit={handlePublishTest} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Test Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Sunday All-India Live Test — JEE/NEET PCMB"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Scheduled Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={LABEL_CLASS}>Mins</label>
                    <input
                      type="number"
                      min={15}
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Total Marks</label>
                    <input
                      type="number"
                      min={10}
                      value={totalMarks}
                      onChange={(e) => setTotalMarks(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setScheduledAt(getNextSundayNoonIstLocal())}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#00B79E]/35 bg-[#E6F8F5] px-3 py-1.5 text-xs font-semibold text-[#007D6C] dark:bg-[#00B79E]/15 dark:text-[#3EDAC2]"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Snap to Next Sunday 12:00 PM IST
                </button>
                <label className="inline-flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={isWeeklySunday}
                    onChange={(e) => setIsWeeklySunday(e.target.checked)}
                    className="h-4 w-4 accent-[#00B79E]"
                  />
                  <span>Official Weekly Sunday Test</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={notifyStudents}
                    onChange={(e) => setNotifyStudents(e.target.checked)}
                    className="h-4 w-4 accent-[#00B79E]"
                  />
                  <span>Notify All Students Immediately</span>
                </label>
              </div>

              {/* Structured MCQ Builder vs JSON Import Switch */}
              <div className="flex items-center justify-between border-t border-[#DDE7E4] pt-4 dark:border-[#282E2D]">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setInputMode("builder")}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                      inputMode === "builder"
                        ? "border-[#00B79E] bg-[#E6F8F5] text-[#007D6C] dark:bg-[#00B79E]/15 dark:text-[#3EDAC2]"
                        : "border-[#DDE7E4] text-[#556966] dark:border-[#2C3332]"
                    }`}
                  >
                    Structured MCQ Builder
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setJsonInput(JSON.stringify(questions, null, 2));
                      setInputMode("json");
                    }}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                      inputMode === "json"
                        ? "border-[#00B79E] bg-[#E6F8F5] text-[#007D6C] dark:bg-[#00B79E]/15 dark:text-[#3EDAC2]"
                        : "border-[#DDE7E4] text-[#556966] dark:border-[#2C3332]"
                    }`}
                  >
                    JSON Bulk Import
                  </button>
                </div>

                {inputMode === "builder" && (
                  <button
                    type="button"
                    onClick={() =>
                      setQuestions((prev) => [
                        ...prev,
                        createBlankQuestion(prev.length),
                      ])
                    }
                    className={SECONDARY_BTN_CLASS}
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Question</span>
                  </button>
                )}
              </div>

              {inputMode === "builder" ? (
                <div className="space-y-4">
                  {questions.map((q, idx) => (
                    <div
                      key={q.id + idx}
                      className="rounded-2xl border border-[#DDE7E4] bg-[#F7FAF9] p-4 dark:border-[#2C3332] dark:bg-[#141717]"
                    >
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-xs font-bold uppercase tracking-wider text-[#009984]">
                          Question #{idx + 1}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={q.subject}
                            onChange={(e) =>
                              updateQuestion(idx, { subject: e.target.value })
                            }
                            className="rounded-lg border border-[#DDE7E4] bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold dark:border-[#2C3332] dark:bg-[#191C1C]"
                          >
                            <option value="Physics">Physics</option>
                            <option value="Chemistry">Chemistry</option>
                            <option value="Mathematics">Mathematics</option>
                            <option value="Biology">Biology</option>
                          </select>
                          <input
                            type="text"
                            value={q.chapter_name}
                            onChange={(e) =>
                              updateQuestion(idx, {
                                chapter_name: e.target.value,
                              })
                            }
                            placeholder="Chapter tag"
                            className="w-40 rounded-lg border border-[#DDE7E4] bg-[#FFFFFF] px-2.5 py-1 text-xs dark:border-[#2C3332] dark:bg-[#191C1C]"
                          />
                          <input
                            type="number"
                            min={1}
                            value={q.marks}
                            onChange={(e) =>
                              updateQuestion(idx, {
                                marks: Number(e.target.value || 4),
                              })
                            }
                            title="Positive Marks"
                            className="w-16 rounded-lg border border-[#DDE7E4] bg-[#FFFFFF] px-2 py-1 text-xs font-semibold dark:border-[#2C3332] dark:bg-[#191C1C]"
                          />
                          <input
                            type="number"
                            min={0}
                            value={q.negative_marks}
                            onChange={(e) =>
                              updateQuestion(idx, {
                                negative_marks: Number(e.target.value || 0),
                              })
                            }
                            title="Negative Marks"
                            className="w-16 rounded-lg border border-[#DDE7E4] bg-[#FFFFFF] px-2 py-1 text-xs font-semibold dark:border-[#2C3332] dark:bg-[#191C1C]"
                          />
                          {questions.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setQuestions((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="rounded-lg p-1 text-rose-600 hover:bg-rose-500/10"
                              aria-label="Remove question"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <textarea
                        rows={2}
                        value={q.question_text}
                        onChange={(e) =>
                          updateQuestion(idx, { question_text: e.target.value })
                        }
                        placeholder="Enter exact question prompt..."
                        className={`${INPUT_CLASS} bg-[#FFFFFF] dark:bg-[#191C1C]`}
                      />

                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {q.options.map((opt, optIdx) => (
                          <div
                            key={optIdx}
                            className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                              q.correct_index === optIdx
                                ? "border-[#00B79E] bg-[#E6F8F5]/60 dark:bg-[#00B79E]/15"
                                : "border-[#DDE7E4] bg-[#FFFFFF] dark:border-[#2C3332] dark:bg-[#191C1C]"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`correct-${idx}`}
                              checked={q.correct_index === optIdx}
                              onChange={() =>
                                updateQuestion(idx, { correct_index: optIdx })
                              }
                              className="h-4 w-4 accent-[#00B79E]"
                              title="Mark as correct option"
                            />
                            <span className="text-xs font-bold text-[#556966]">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) =>
                                updateOption(idx, optIdx, e.target.value)
                              }
                              placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                              className="w-full bg-transparent text-xs text-[#011338] focus:outline-none dark:text-[#F1F5F4]"
                            />
                          </div>
                        ))}
                      </div>

                      <input
                        type="text"
                        value={q.explanation ?? ""}
                        onChange={(e) =>
                          updateQuestion(idx, { explanation: e.target.value })
                        }
                        placeholder="Optional worked solution / explanation..."
                        className={`${INPUT_CLASS} mt-2.5 bg-[#FFFFFF] py-2 text-xs dark:bg-[#191C1C]`}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                      Paste a JSON array of MCQs (`subject`, `chapter_name`,
                      `question_text`, `options`, `correct_index`, `marks`,
                      `negative_marks`).
                    </p>
                    <button
                      type="button"
                      onClick={importJsonToBuilder}
                      className="text-xs font-semibold text-[#009984] hover:underline"
                    >
                      Validate & Preview in Builder
                    </button>
                  </div>
                  <textarea
                    rows={14}
                    value={jsonInput}
                    onChange={(e) => setJsonInput(e.target.value)}
                    className={`${INPUT_CLASS} font-mono text-xs`}
                  />
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={uploading}
                  className={`${PRIMARY_BTN_CLASS} px-6 py-3`}
                >
                  <Upload className="h-4 w-4" />
                  <span>
                    {uploading
                      ? "Publishing Test..."
                      : "Publish All-India Test to All Students"}
                  </span>
                </button>
              </div>
            </form>
          </AdminCard>

          {/* Uploaded Tests Archive */}
          <AdminCard className="p-6">
            <h3 className="mb-4 font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
              Uploaded All-India Tests ({tests.length})
            </h3>
            {tests.length === 0 ? (
              <p className="text-xs text-[#556966]">
                No tests uploaded yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {tests.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-4 dark:border-[#2C3332] dark:bg-[#141717]"
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-[#011338] dark:text-[#F1F5F4]">
                        {t.title}
                      </p>
                      <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                        {formatDateTime(t.scheduled_at)} · {t.question_count}{" "}
                        MCQs · {t.total_marks} Marks · {t.attempt_count}{" "}
                        submissions
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTestId(t.id);
                          setActiveTab("analytics");
                        }}
                        className={SECONDARY_BTN_CLASS}
                      >
                        View Analytics
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(t)}
                        className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-2.5 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                        aria-label="Delete test"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </div>
      )}

      {/* TAB 2: ALL-INDIA TEST ANALYTICS & PAPER CHECKING */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          {/* Filter Strip */}
          <AdminCard className="p-4">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedTestId}
                onChange={(e) => setSelectedTestId(e.target.value)}
                className="min-w-[240px] rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] px-3.5 py-2.5 text-xs font-semibold text-[#011338] dark:border-[#2C3332] dark:bg-[#141717] dark:text-[#F1F5F4]"
              >
                <option value="ALL">All Published All-India Tests</option>
                {tests.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.attempt_count} attempts)
                  </option>
                ))}
              </select>

              <div className="relative min-w-[220px] flex-1 max-w-sm">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F827F]" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search student name, email, exam..."
                  className={`${INPUT_CLASS} pl-10`}
                />
              </div>
            </div>
          </AdminCard>

          {/* KPI Strip */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminCard className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
                Total Submissions
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
                {analyticsStats.participants}
              </p>
            </AdminCard>
            <AdminCard className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
                Mean National Score
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
                {analyticsStats.meanScore}/100
              </p>
            </AdminCard>
            <AdminCard className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
                Top All-India Score
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#009984] dark:text-[#3CD8C0]">
                {analyticsStats.topScore}/100
              </p>
            </AdminCard>
            <AdminCard className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
                Mentorship Recommended (&lt;50)
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
                {analyticsStats.needMentorship}
              </p>
            </AdminCard>
          </div>

          {/* Score Distribution Chart */}
          <AdminCard className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                  Score Band Distribution (/100)
                </h3>
                <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                  Students grouped across quartile performance bands
                </p>
              </div>
              <Award className="h-5 w-5 text-[#00B79E]" />
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analyticsStats.histogram}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DDE7E4" opacity={0.5} />
                  <XAxis dataKey="band" tick={{ fontSize: 12, fill: "#607471" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#607471" }} />
                  <Tooltip />
                  <Bar
                    dataKey="students"
                    name="Students"
                    fill="#00B79E"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </AdminCard>

          {/* National Rank Leaderboard Table */}
          <AdminCard className="overflow-hidden">
            <div className="border-b border-[#DDE7E4] px-6 py-4 dark:border-[#282E2D]">
              <h3 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                National Rank Leaderboard & Paper Checking (
                {filteredAttempts.length})
              </h3>
              <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                Inspect any student&apos;s answer sheet for automated key
                checking or manual examiner grading
              </p>
            </div>

            {filteredAttempts.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#556966]">
                No student test attempts found for this selection yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#DDE7E4] bg-[#F7FAF9] text-xs uppercase tracking-wider text-[#556966] dark:border-[#282E2D] dark:bg-[#141717] dark:text-[#9AA8A5]">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">AIR Rank</th>
                      <th className="px-5 py-3.5 font-semibold">Student</th>
                      <th className="px-5 py-3.5 font-semibold">Test</th>
                      <th className="px-5 py-3.5 font-semibold">Score / 100</th>
                      <th className="px-5 py-3.5 font-semibold">Percentile</th>
                      <th className="px-5 py-3.5 font-semibold">Check Status</th>
                      <th className="px-5 py-3.5 text-right font-semibold">
                        Answer Sheet
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF4F2] dark:divide-[#242929]">
                    {filteredAttempts.map((a) => (
                      <tr
                        key={a.id}
                        className="hover:bg-[#F7FAF9]/75 dark:hover:bg-[#202424]/75"
                      >
                        <td className="px-5 py-4 font-display text-base font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
                          #{a.national_rank}
                        </td>
                        <td className="px-5 py-4">
                          <Link
                            href={`/admin/students/${a.student_id}`}
                            className="font-semibold text-[#011338] hover:text-[#009984] dark:text-[#F1F5F4]"
                          >
                            {a.student_name}
                          </Link>
                          <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                            {a.student_exam || "Student"}
                            {a.student_is_village ? " · Village" : ""}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-xs">
                          <p className="font-medium text-[#011338] dark:text-[#F1F5F4]">
                            {a.test_title}
                          </p>
                          <p className="text-[#556966]">
                            {formatDateTime(a.submitted_at)}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge
                            tone={a.recommend_mentorship ? "rose" : "emerald"}
                          >
                            {a.score} / {a.max_score}
                          </StatusBadge>
                          {a.recommend_mentorship && (
                            <p className="mt-1 text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                              Recommend 1:1 Mentorship
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4 font-semibold tabular-nums">
                          {a.percentile}%
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge
                            tone={a.checked_by_admin ? "teal" : "neutral"}
                          >
                            {a.checked_by_admin ? "Admin Verified" : "Auto-Scored"}
                          </StatusBadge>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => openPaperChecker(a)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#00B79E]/35 bg-[#E6F8F5] px-3 py-1.5 text-xs font-semibold text-[#007D6C] hover:bg-[#00B79E] hover:text-white dark:bg-[#00B79E]/15 dark:text-[#3EDAC2]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Inspect & Check Paper</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminCard>
        </div>
      )}

      {/* PAPER CHECKING / ANSWER SHEET INSPECTION MODAL */}
      {inspectAttempt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111313]/60 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#DDE7E4] bg-[#FFFFFF] shadow-editorial-hover dark:border-[#282E2D] dark:bg-[#191C1C]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#DDE7E4] px-6 py-4 dark:border-[#282E2D]">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#011338] dark:text-[#F1F5F4]">
                  Paper Checking — {inspectAttempt.student_name}
                </h3>
                <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                  {inspectAttempt.test_title} · AIR #{inspectAttempt.national_rank} ·{" "}
                  {inspectAttempt.percentile}%ile
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectAttempt(null)}
                className="rounded-lg p-1.5 text-[#556966] hover:bg-[#EEF4F2] dark:hover:bg-[#232727]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {/* Personalized Chapters */}
              {inspectAttempt.personalized_chapters?.length > 0 && (
                <div className="rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-3.5 dark:border-[#2C3332] dark:bg-[#141717]">
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#556966]">
                    Student&apos;s Weekly Studied Chapters
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {inspectAttempt.personalized_chapters.map((ch) => (
                      <StatusBadge key={ch} tone="teal">
                        {ch}
                      </StatusBadge>
                    ))}
                  </div>
                </div>
              )}

              {/* Question-by-Question Answer Sheet */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#00B79E]" />
                  <h4 className="font-display text-sm font-bold text-[#011338] dark:text-[#F1F5F4]">
                    Question-by-Question Answer Sheet (
                    {inspectAttempt.test_questions.length} Questions)
                  </h4>
                </div>

                {inspectAttempt.test_questions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#DDE7E4] p-5 text-xs text-[#556966] dark:border-[#2C3332]">
                    <p className="font-semibold">Raw Submitted Answers Payload:</p>
                    <pre className="mt-2 overflow-x-auto rounded-lg bg-[#F7FAF9] p-3 font-mono text-[11px] dark:bg-[#141717]">
                      {JSON.stringify(inspectAttempt.answers, null, 2)}
                    </pre>
                  </div>
                ) : (
                  (() => {
                    const responses = extractStudentResponses(inspectAttempt);
                    return inspectAttempt.test_questions.map((q, idx) => {
                      const chosen = responses[q.id];
                      const attempted = chosen !== undefined;
                      const isCorrect = attempted && chosen === q.correct_index;
                      const defaultMarks = !attempted
                        ? 0
                        : isCorrect
                          ? q.marks
                          : -q.negative_marks;
                      const overrideVal =
                        manualOverrides[q.id] !== undefined
                          ? manualOverrides[q.id]
                          : defaultMarks;

                      return (
                        <div
                          key={q.id + idx}
                          className="rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-4 dark:border-[#2C3332] dark:bg-[#141717]"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-[#009984]">
                                Q{idx + 1}
                              </span>
                              <StatusBadge tone="neutral">{q.subject}</StatusBadge>
                              <StatusBadge
                                tone={
                                  !attempted
                                    ? "neutral"
                                    : isCorrect
                                      ? "emerald"
                                      : "rose"
                                }
                              >
                                {!attempted
                                  ? "Unattempted"
                                  : isCorrect
                                    ? `Correct (+${q.marks})`
                                    : `Incorrect (-${q.negative_marks})`}
                              </StatusBadge>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-[#556966]">Awarded:</span>
                              <input
                                type="number"
                                value={overrideVal}
                                onChange={(e) => {
                                  const next = {
                                    ...manualOverrides,
                                    [q.id]: Number(e.target.value),
                                  };
                                  setManualOverrides(next);
                                  // Recompute suggested manual total score cleanly
                                  const total =
                                    inspectAttempt.test_questions.reduce(
                                      (acc, item) => {
                                        if (next[item.id] !== undefined) {
                                          return acc + next[item.id];
                                        }
                                        const sel = responses[item.id];
                                        if (sel === undefined) return acc;
                                        return (
                                          acc +
                                          (sel === item.correct_index
                                            ? item.marks
                                            : -item.negative_marks)
                                        );
                                      },
                                      0
                                    );
                                  setManualScore(
                                    String(
                                      Math.max(
                                        0,
                                        Math.min(
                                          inspectAttempt.max_score,
                                          total
                                        )
                                      )
                                    )
                                  );
                                }}
                                className="w-16 rounded-lg border border-[#DDE7E4] bg-[#FFFFFF] px-2 py-1 text-center font-mono font-bold dark:border-[#2C3332] dark:bg-[#191C1C]"
                              />
                            </div>
                          </div>

                          <p className="mt-2 text-sm font-medium text-[#011338] dark:text-[#F1F5F4]">
                            {q.question_text}
                          </p>
                          <div className="mt-2 grid gap-1.5 text-xs sm:grid-cols-2">
                            {q.options.map((opt, oIdx) => {
                              const isKey = oIdx === q.correct_index;
                              const isPick = attempted && chosen === oIdx;
                              return (
                                <div
                                  key={oIdx}
                                  className={`rounded-lg border px-2.5 py-1.5 ${
                                    isKey
                                      ? "border-emerald-500/40 bg-emerald-500/10 font-semibold text-emerald-800 dark:text-emerald-200"
                                      : isPick
                                        ? "border-rose-500/40 bg-rose-500/10 font-semibold text-rose-800 dark:text-rose-200"
                                        : "border-[#DDE7E4] bg-[#FFFFFF] text-[#556966] dark:border-[#282E2D] dark:bg-[#191C1C] dark:text-[#9AA8A5]"
                                  }`}
                                >
                                  {String.fromCharCode(65 + oIdx)}. {opt}
                                  {isKey && " [Key]"}
                                  {isPick && " [Student]"}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    });
                  })()
                )}
              </div>

              {/* Examiner Manual Score & Remarks */}
              <div className="grid gap-4 rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-4 dark:border-[#2C3332] dark:bg-[#141717] sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>
                    Final Verified Score (/{inspectAttempt.max_score})
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={inspectAttempt.max_score}
                    step="0.5"
                    value={manualScore}
                    onChange={(e) => setManualScore(e.target.value)}
                    className={`${INPUT_CLASS} bg-[#FFFFFF] font-mono text-base font-bold dark:bg-[#191C1C]`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>
                    Examiner Remarks / Feedback to Student
                  </label>
                  <input
                    type="text"
                    value={examinerRemarks}
                    onChange={(e) => setExaminerRemarks(e.target.value)}
                    placeholder="e.g. Strong conceptual grasp in Physics; revise Chemical Kinetics numericals."
                    className={`${INPUT_CLASS} bg-[#FFFFFF] dark:bg-[#191C1C]`}
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DDE7E4] px-6 py-4 dark:border-[#282E2D]">
              <button
                type="button"
                disabled={gradingBusy}
                onClick={() => runGrading("auto_regrade")}
                className={SECONDARY_BTN_CLASS}
              >
                <RefreshCw className="h-4 w-4" />
                <span>Run Auto-Check Against Key</span>
              </button>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setInspectAttempt(null)}
                  className={SECONDARY_BTN_CLASS}
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={gradingBusy}
                  onClick={() => runGrading("manual")}
                  className={PRIMARY_BTN_CLASS}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {gradingBusy
                      ? "Updating Ranks..."
                      : "Save Manual Grade & Recompute Ranks"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete All-India Test?"
        description={`Delete "${deleteTarget?.title}" and all ${deleteTarget?.attempt_count ?? 0} associated student attempts?`}
        confirmLabel="Delete Test"
        busy={deleting}
        onConfirm={handleDeleteTest}
        onCancel={() => setDeleteTarget(null)}
      />

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
