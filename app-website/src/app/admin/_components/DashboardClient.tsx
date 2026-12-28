"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Database,
  GraduationCap,
  HardDrive,
  IndianRupee,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AdminCard,
  MigrationNotice,
  SECONDARY_BTN_CLASS,
  StatusBadge,
  formatBytes,
  formatDateTime,
  formatInr,
} from "./ui";

interface AnalyticsPayload {
  supabaseConfigured: boolean;
  migrationRequired: boolean;
  tableCounts: {
    students: number;
    teachers: number;
    parents: number;
    study_materials: number;
    pyqs: number;
    live_tests: number;
    test_attempts: number;
    mentorship_bookings: number;
    login_logs: number;
    notifications: number;
    courses: number;
    discounts: number;
    media_assets: number;
  };
  cloudinary: {
    connected: boolean;
    error: string | null;
    plan: string | null;
    credits: { usage: number; limit: number; usedPercent: number };
    storage: { bytes: number; creditsUsage: number };
    bandwidth: { bytes: number; creditsUsage: number };
    transformations: { usage: number; creditsUsage: number };
    resources: number;
    derivedResources: number;
    requests: number;
    lastUpdated: string | null;
  };
  charts: {
    userGrowth: Array<{
      date: string;
      students: number;
      teachers: number;
      parents: number;
    }>;
    dailyLogins: Array<{
      date: string;
      success: number;
      admin: number;
      failed: number;
    }>;
    subjectEngagement: Array<{
      subject: string;
      materials: number;
      pyqs: number;
      activity: number;
    }>;
    mentorshipRevenue: Array<{
      date: string;
      revenue: number;
      bookings: number;
    }>;
    sundayTestParticipation: Array<{
      testId: string;
      name: string;
      participants: number;
      avgScore: number;
    }>;
  };
  summary: {
    totalRevenue: number;
    villageStudents: number;
    averageTestScore: number;
    activeExamCycle: string;
  };
  recentLogins: Array<{
    id: string;
    email: string;
    role: string;
    action: string;
    device_info: unknown;
    created_at: string;
  }>;
  syncLogs: Array<{
    id: string;
    exam_cycle: string;
    items_added: number;
    items_verified: number;
    status: string;
    ran_at: string;
  }>;
}

const CHART_TOOLTIP_STYLE = {
  backgroundColor: "#FFFFFF",
  border: "1px solid #DDE7E4",
  borderRadius: "12px",
  fontSize: "12px",
  color: "#011338",
  boxShadow: "0 10px 25px -8px rgba(1, 19, 56, 0.12)",
};

export function DashboardClient() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/analytics", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const json = (await res.json()) as AnalyticsPayload & { error?: string };
      if (!res.ok) {
        setError(json.error || "Failed to load dashboard telemetry.");
      } else {
        setData(json);
      }
    } catch {
      setError("Network error while fetching admin analytics.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics(false);
  }, [loadAnalytics]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-[#DDE7E4] bg-[#FFFFFF] dark:border-[#282E2D] dark:bg-[#191C1C]"
            />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-2xl border border-[#DDE7E4] bg-[#FFFFFF] dark:border-[#282E2D] dark:bg-[#191C1C]" />
          <div className="h-72 animate-pulse rounded-2xl border border-[#DDE7E4] bg-[#FFFFFF] dark:border-[#282E2D] dark:bg-[#191C1C]" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <AdminCard className="p-6">
        <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
          {error || "Unable to load analytics."}
        </p>
        <button
          type="button"
          onClick={() => loadAnalytics(true)}
          className={`${SECONDARY_BTN_CLASS} mt-4`}
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </AdminCard>
    );
  }

  const tc = data.tableCounts;
  const totalUsers = tc.students + tc.teachers + tc.parents;
  const dbRows = [
    { label: "Students", value: tc.students, href: "/admin/students" },
    { label: "Teachers", value: tc.teachers, href: "/admin/teachers" },
    { label: "Parents", value: tc.parents, href: "/admin/users" },
    { label: "Study Materials", value: tc.study_materials, href: "/admin/settings" },
    { label: "PYQs Bank", value: tc.pyqs, href: "/admin/settings" },
    { label: "Live Tests", value: tc.live_tests, href: "/admin/tests" },
    { label: "Test Attempts", value: tc.test_attempts, href: "/admin/tests" },
    {
      label: "Mentorship Bookings",
      value: tc.mentorship_bookings,
      href: "/admin/users",
    },
    { label: "Login Logs", value: tc.login_logs, href: "/admin" },
    { label: "Notifications", value: tc.notifications, href: "/admin/courses" },
  ];

  const creditPct = Math.min(100, Math.max(0, data.cloudinary.credits.usedPercent));

  return (
    <div className="space-y-6">
      <MigrationNotice visible={data.migrationRequired} />

      {/* Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone="teal">
            <ShieldCheck className="h-3.5 w-3.5" />
            Exam Cycle {data.summary.activeExamCycle}
          </StatusBadge>
          <StatusBadge tone={data.cloudinary.connected ? "emerald" : "amber"}>
            <HardDrive className="h-3.5 w-3.5" />
            Cloudinary {data.cloudinary.connected ? "Live" : "Offline"}
          </StatusBadge>
        </div>
        <button
          type="button"
          onClick={() => loadAnalytics(true)}
          disabled={refreshing}
          className={SECONDARY_BTN_CLASS}
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          <span>{refreshing ? "Refreshing..." : "Refresh Telemetry"}</span>
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminCard className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
              Total Registered Users
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#00B79E]/25 bg-[#E6F8F5] text-[#009984] dark:bg-[#00B79E]/15 dark:text-[#3CD8C0]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {totalUsers.toLocaleString("en-IN")}
          </p>
          <p className="mt-1.5 text-xs text-[#556966] dark:text-[#9AA8A5]">
            {tc.students} students · {tc.teachers} teachers · {tc.parents} parents
          </p>
        </AdminCard>

        <AdminCard className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
              Mentorship Revenue
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#00B79E]/25 bg-[#E6F8F5] text-[#009984] dark:bg-[#00B79E]/15 dark:text-[#3CD8C0]">
              <IndianRupee className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {formatInr(data.summary.totalRevenue)}
          </p>
          <p className="mt-1.5 text-xs text-[#556966] dark:text-[#9AA8A5]">
            {tc.mentorship_bookings} total bookings · {data.summary.villageStudents} village students
          </p>
        </AdminCard>

        <AdminCard className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
              Curriculum Catalog
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#00B79E]/25 bg-[#E6F8F5] text-[#009984] dark:bg-[#00B79E]/15 dark:text-[#3CD8C0]">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {(tc.study_materials + tc.pyqs).toLocaleString("en-IN")}
          </p>
          <p className="mt-1.5 text-xs text-[#556966] dark:text-[#9AA8A5]">
            {tc.study_materials} study materials · {tc.pyqs} verified PYQs
          </p>
        </AdminCard>

        <AdminCard className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#556966] dark:text-[#9AA8A5]">
              Sunday All-India Tests
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#00B79E]/25 bg-[#E6F8F5] text-[#009984] dark:bg-[#00B79E]/15 dark:text-[#3CD8C0]">
              <ClipboardCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
            {tc.test_attempts.toLocaleString("en-IN")}
          </p>
          <p className="mt-1.5 text-xs text-[#556966] dark:text-[#9AA8A5]">
            {tc.live_tests} tests published · Avg {data.summary.averageTestScore}/100
          </p>
        </AdminCard>
      </div>

      {/* Live Supabase DB Row Counts + Live Cloudinary Usage Telemetry */}
      <div className="grid gap-6 lg:grid-cols-12">
        <AdminCard className="p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Database className="h-5 w-5 text-[#00B79E]" />
              <div>
                <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                  Live Supabase Table Counts
                </h2>
                <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                  Exact live row counts across all 10 core GYAVU database tables
                </p>
              </div>
            </div>
            <StatusBadge tone={data.migrationRequired ? "amber" : "emerald"}>
              {data.migrationRequired ? "Pending Schema" : "Connected"}
            </StatusBadge>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {dbRows.map((row) => (
              <Link
                key={row.label}
                href={row.href}
                className="group rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-3 transition hover:border-[#00B79E]/50 hover:bg-[#FFFFFF] dark:border-[#2C3332] dark:bg-[#141717] dark:hover:border-[#00B79E]/40 dark:hover:bg-[#1F2424]"
              >
                <p className="truncate text-[11px] font-medium text-[#556966] dark:text-[#9AA8A5]">
                  {row.label}
                </p>
                <p className="mt-1.5 font-display text-xl font-extrabold tabular-nums text-[#011338] group-hover:text-[#009984] dark:text-[#F1F5F4] dark:group-hover:text-[#3CD8C0]">
                  {row.value.toLocaleString("en-IN")}
                </p>
              </Link>
            ))}
          </div>
        </AdminCard>

        <AdminCard className="p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <HardDrive className="h-5 w-5 text-[#00B79E]" />
              <div>
                <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                  Cloudinary Admin API Usage
                </h2>
                <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                  Live quota, storage, bandwidth & media resources
                </p>
              </div>
            </div>
            {data.cloudinary.plan && (
              <StatusBadge tone="teal">{data.cloudinary.plan}</StatusBadge>
            )}
          </div>

          {!data.cloudinary.connected ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
              {data.cloudinary.error || "Cloudinary credentials unavailable."}
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#3F5350] dark:text-[#B1C0BD]">
                    Monthly Credits Used
                  </span>
                  <span className="font-mono font-bold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
                    {data.cloudinary.credits.usage.toFixed(2)} /{" "}
                    {data.cloudinary.credits.limit} ({creditPct.toFixed(1)}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EEF4F2] dark:bg-[#242929]">
                  <div
                    className="h-full rounded-full bg-[#00B79E] transition-all"
                    style={{ width: `${Math.max(2, creditPct)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-3 dark:border-[#2C3332] dark:bg-[#141717]">
                  <p className="text-[11px] font-medium text-[#556966] dark:text-[#9AA8A5]">
                    Storage Used
                  </p>
                  <p className="mt-1 font-display text-base font-bold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
                    {formatBytes(data.cloudinary.storage.bytes)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-3 dark:border-[#2C3332] dark:bg-[#141717]">
                  <p className="text-[11px] font-medium text-[#556966] dark:text-[#9AA8A5]">
                    Bandwidth (30d)
                  </p>
                  <p className="mt-1 font-display text-base font-bold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
                    {formatBytes(data.cloudinary.bandwidth.bytes)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-3 dark:border-[#2C3332] dark:bg-[#141717]">
                  <p className="text-[11px] font-medium text-[#556966] dark:text-[#9AA8A5]">
                    Transformations
                  </p>
                  <p className="mt-1 font-display text-base font-bold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
                    {data.cloudinary.transformations.usage.toLocaleString(
                      "en-IN"
                    )}
                  </p>
                </div>
                <div className="rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-3 dark:border-[#2C3332] dark:bg-[#141717]">
                  <p className="text-[11px] font-medium text-[#556966] dark:text-[#9AA8A5]">
                    Total Resources
                  </p>
                  <p className="mt-1 font-display text-base font-bold tabular-nums text-[#011338] dark:text-[#F1F5F4]">
                    {data.cloudinary.resources.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 text-xs text-[#556966] dark:text-[#9AA8A5]">
                <span>Derived: {data.cloudinary.derivedResources}</span>
                <Link
                  href="/admin/media"
                  className="font-semibold text-[#009984] hover:underline dark:text-[#3CD8C0]"
                >
                  Open Media Library →
                </Link>
              </div>
            </div>
          )}
        </AdminCard>
      </div>

      {/* Interactive Recharts Section — Row 1 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <AdminCard className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                User Growth (14-Day Cumulative)
              </h3>
              <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                Students, Teachers, and Parents onboarded across GYAVU
              </p>
            </div>
            <TrendingUp className="h-4 w-4 text-[#00B79E]" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.charts.userGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDE7E4" opacity={0.5} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#607471" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#607471" }} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="students"
                  name="Students"
                  stroke="#00B79E"
                  fill="#00B79E"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="teachers"
                  name="Teachers"
                  stroke="#D97706"
                  fill="#D97706"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="parents"
                  name="Parents"
                  stroke="#4D9078"
                  fill="#4D9078"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>

        <AdminCard className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                Daily Logins & Auth Events
              </h3>
              <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                Verified mobile app logins, admin sessions, and blocked attempts
              </p>
            </div>
            <Activity className="h-4 w-4 text-[#00B79E]" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.dailyLogins}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDE7E4" opacity={0.5} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#607471" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#607471" }} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="success"
                  name="App Logins"
                  fill="#00B79E"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="admin"
                  name="Admin Logins"
                  fill="#007D6C"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="failed"
                  name="Failed"
                  fill="#E11D48"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
      </div>

      {/* Interactive Recharts Section — Row 2 */}
      <div className="grid gap-6 lg:grid-cols-3">
        <AdminCard className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                Subject Engagement (PCMB)
              </h3>
              <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                Study materials, PYQs & student opens
              </p>
            </div>
            <BarChart3 className="h-4 w-4 text-[#00B79E]" />
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.subjectEngagement}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDE7E4" opacity={0.5} />
                <XAxis dataKey="subject" tick={{ fontSize: 11, fill: "#607471" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#607471" }} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="materials" name="Materials" fill="#00B79E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pyqs" name="PYQs" fill="#007D6C" radius={[4, 4, 0, 0]} />
                <Bar dataKey="activity" name="Opens" fill="#D97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>

        <AdminCard className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                Mentorship Revenue (₹)
              </h3>
              <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                14-day paid 1:1 sessions revenue
              </p>
            </div>
            <IndianRupee className="h-4 w-4 text-[#00B79E]" />
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.charts.mentorshipRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDE7E4" opacity={0.5} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#607471" }} />
                <YAxis tick={{ fontSize: 11, fill: "#607471" }} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue (₹)"
                  stroke="#00B79E"
                  fill="#00B79E"
                  fillOpacity={0.22}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>

        <AdminCard className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                Sunday Test Participation
              </h3>
              <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                Participants & mean score out of 100
              </p>
            </div>
            <GraduationCap className="h-4 w-4 text-[#00B79E]" />
          </div>
          <div className="h-60 w-full">
            {data.charts.sundayTestParticipation.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-[#DDE7E4] text-center text-xs text-[#556966] dark:border-[#2C3332] dark:text-[#9AA8A5]">
                <ClipboardCheck className="mb-2 h-6 w-6 text-[#00B79E]" />
                <p>No Sunday live tests recorded yet.</p>
                <Link
                  href="/admin/tests"
                  className="mt-2 font-semibold text-[#009984] hover:underline"
                >
                  Create 100-Mark Test →
                </Link>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.sundayTestParticipation}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DDE7E4" opacity={0.5} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#607471" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#607471" }} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="participants"
                    name="Students"
                    fill="#00B79E"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="avgScore"
                    name="Avg / 100"
                    fill="#D97706"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </AdminCard>
      </div>

      {/* Bottom Row: Recent Login Activity Log + Weekly 2027/2028 Sync Health */}
      <div className="grid gap-6 lg:grid-cols-12">
        <AdminCard className="p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-[#00B79E]" />
              <div>
                <h3 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                  Recent Login Activity Log
                </h3>
                <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                  Live security audit feed from Supabase{" "}
                  <code>login_logs</code>
                </p>
              </div>
            </div>
            <StatusBadge tone="neutral">
              {data.recentLogins.length} recent
            </StatusBadge>
          </div>

          {data.recentLogins.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDE7E4] py-10 text-center text-xs text-[#556966] dark:border-[#2C3332] dark:text-[#9AA8A5]">
              No login events recorded yet. Once Supabase schema is migrated,
              every mobile and admin sign-in appears here in real time.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DDE7E4] text-[11px] uppercase tracking-wider text-[#5A6E6B] dark:border-[#282E2D] dark:text-[#8E9D9A]">
                    <th className="pb-2.5 pr-3 font-semibold">Email</th>
                    <th className="pb-2.5 pr-3 font-semibold">Role</th>
                    <th className="pb-2.5 pr-3 font-semibold">Action</th>
                    <th className="pb-2.5 font-semibold">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F2] dark:divide-[#232727]">
                  {data.recentLogins.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 pr-3 font-medium text-[#011338] dark:text-[#F1F5F4]">
                        {log.email}
                      </td>
                      <td className="py-2.5 pr-3 capitalize text-[#556966] dark:text-[#9AA8A5]">
                        {log.role}
                      </td>
                      <td className="py-2.5 pr-3">
                        <StatusBadge
                          tone={
                            log.action === "failed_login"
                              ? "rose"
                              : log.action === "admin_login"
                                ? "teal"
                                : "emerald"
                          }
                        >
                          {log.action}
                        </StatusBadge>
                      </td>
                      <td className="py-2.5 tabular-nums text-[#556966] dark:text-[#9AA8A5]">
                        {formatDateTime(log.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminCard>

        <AdminCard className="p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-[#00B79E]" />
              <div>
                <h3 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                  2027/2028 Material Sync Health
                </h3>
                <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                  Weekly Sunday 02:00 UTC auto-refresh cron log
                </p>
              </div>
            </div>
            <Link
              href="/admin/settings"
              className="text-xs font-semibold text-[#009984] hover:underline dark:text-[#3CD8C0]"
            >
              Manage →
            </Link>
          </div>

          {data.syncLogs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDE7E4] p-6 text-center text-xs text-[#556966] dark:border-[#2C3332] dark:text-[#9AA8A5]">
              <p>No weekly sync executions logged yet.</p>
              <Link
                href="/admin/settings"
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#00B79E] px-3.5 py-2 font-semibold text-white hover:bg-[#009984]"
              >
                Trigger Manual Sync
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {data.syncLogs.map((run) => (
                <div
                  key={run.id}
                  className="rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-3.5 dark:border-[#2C3332] dark:bg-[#141717]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs font-bold text-[#011338] dark:text-[#F1F5F4]">
                      Cycle {run.exam_cycle}
                    </span>
                    <StatusBadge
                      tone={run.status === "success" ? "emerald" : "amber"}
                    >
                      {run.status}
                    </StatusBadge>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-[#556966] dark:text-[#9AA8A5]">
                    <span>
                      +{run.items_added} added · {run.items_verified} verified
                    </span>
                    <span className="tabular-nums">
                      {formatDateTime(run.ran_at)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </AdminCard>
      </div>
    </div>
  );
}
