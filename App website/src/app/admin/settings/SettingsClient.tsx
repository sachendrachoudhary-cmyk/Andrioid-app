"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Play,
  RefreshCw,
  Settings,
  ShieldCheck,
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
} from "../_components/ui";

interface SyncLogRow {
  id: string;
  exam_cycle: string;
  items_added: number;
  items_verified: number;
  status: string;
  details: Record<string, unknown> | null;
  ran_at: string;
}

interface SettingsPayload {
  migrationRequired: boolean;
  settings: {
    app_download_link: string;
    app_version: string;
    release_notes: string;
    app_download_updated_at?: string | null;
    current_exam_cycle: string;
    whatsapp_automation_status: string;
    announcement_banner: string;
  };
  syncLogs: SyncLogRow[];
  integrations: {
    supabase: boolean;
    cloudinary: boolean;
    razorpay: boolean;
    gemini: boolean;
    whatsapp: boolean;
    cronSecret: boolean;
  };
}

export function SettingsClient() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [triggeringSync, setTriggeringSync] = useState(false);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [syncLogs, setSyncLogs] = useState<SyncLogRow[]>([]);
  const [integrations, setIntegrations] = useState<
    SettingsPayload["integrations"] | null
  >(null);
  const [lastDownloadUpdate, setLastDownloadUpdate] = useState<string | null>(
    null
  );
  const [toast, setToast] = useState<ToastState | null>(null);

  const [form, setForm] = useState({
    app_download_link:
      "https://play.google.com/store/apps/details?id=com.gyavu.app",
    app_version: "1.0.0",
    release_notes: "",
    current_exam_cycle: "2027-2028",
    whatsapp_automation_status: "enabled",
    announcement_banner: "",
  });

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const data = (await res.json()) as SettingsPayload;
      setMigrationRequired(Boolean(data.migrationRequired));
      setSyncLogs(data.syncLogs ?? []);
      setIntegrations(data.integrations ?? null);
      if (data.settings) {
        setForm({
          app_download_link: data.settings.app_download_link ?? "",
          app_version: data.settings.app_version ?? "1.0.0",
          release_notes: data.settings.release_notes ?? "",
          current_exam_cycle: data.settings.current_exam_cycle ?? "2027-2028",
          whatsapp_automation_status:
            data.settings.whatsapp_automation_status ?? "enabled",
          announcement_banner: data.settings.announcement_banner ?? "",
        });
        setLastDownloadUpdate(data.settings.app_download_updated_at ?? null);
      }
    } catch {
      setToast({ type: "error", message: "Failed to load platform settings." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: json.error || "Failed to save settings.",
        });
      } else {
        setToast({
          type: "success",
          message:
            "App Download Link & settings saved! Immediately live on the Landing Page and Student/Teacher/Parent apps.",
        });
        await loadSettings();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleTriggerSync() {
    setTriggeringSync(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "trigger_weekly_sync" }),
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: json.error || "Could not trigger weekly sync.",
        });
      } else {
        setToast({
          type: "success",
          message:
            "2027/2028 Study Material Auto-Refresh completed and logged in Supabase!",
        });
        await loadSettings();
      }
    } finally {
      setTriggeringSync(false);
    }
  }

  return (
    <div className="space-y-6">
      <MigrationNotice visible={migrationRequired} />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* App Download Link & Global Configuration */}
        <AdminCard className="p-6 lg:col-span-7">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Download className="h-5 w-5 text-[#00B79E]" />
              <div>
                <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                  App Download Link & Platform Configuration
                </h2>
                <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                  Updates the public Landing Page Download CTA + Student,
                  Teacher & Parent mobile app Settings screens immediately
                </p>
              </div>
            </div>
            {lastDownloadUpdate && (
              <span className="hidden text-[11px] tabular-nums text-[#556966] sm:inline">
                Saved {formatDateTime(lastDownloadUpdate)}
              </span>
            )}
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>
                Live App Download URL (Play Store / APK / EAS Release)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  required
                  value={form.app_download_link}
                  onChange={(e) =>
                    setForm({ ...form, app_download_link: e.target.value })
                  }
                  placeholder="https://play.google.com/store/apps/details?id=com.gyavu.app"
                  className={INPUT_CLASS}
                />
                {form.app_download_link && (
                  <a
                    href={form.app_download_link}
                    target="_blank"
                    rel="noreferrer"
                    className={SECONDARY_BTN_CLASS}
                    title="Test link in new tab"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <StatusBadge tone="teal">Landing Page Download CTA</StatusBadge>
                <StatusBadge tone="neutral">Student App Settings</StatusBadge>
                <StatusBadge tone="neutral">Teacher App Settings</StatusBadge>
                <StatusBadge tone="neutral">Parent App Settings</StatusBadge>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLASS}>App Release Version</label>
                <input
                  type="text"
                  value={form.app_version}
                  onChange={(e) =>
                    setForm({ ...form, app_version: e.target.value })
                  }
                  placeholder="1.0.0"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Active Exam Cycle</label>
                <select
                  value={form.current_exam_cycle}
                  onChange={(e) =>
                    setForm({ ...form, current_exam_cycle: e.target.value })
                  }
                  className={INPUT_CLASS}
                >
                  <option value="2027-2028">2027–2028 (Current)</option>
                  <option value="2026-2027">2026–2027</option>
                  <option value="2028-2029">2028–2029</option>
                </select>
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>Release Notes</label>
              <input
                type="text"
                value={form.release_notes}
                onChange={(e) =>
                  setForm({ ...form, release_notes: e.target.value })
                }
                placeholder="GYAVU 2027-2028 NCERT, PYQ, AI Doubt Solver & Sunday Live Test build"
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLASS}>
                  Parent WhatsApp Automation Status
                </label>
                <select
                  value={form.whatsapp_automation_status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      whatsapp_automation_status: e.target.value,
                    })
                  }
                  className={INPUT_CLASS}
                >
                  <option value="enabled">Enabled (Weekly + Sunday Alerts)</option>
                  <option value="configured_optional">
                    Ready (Deep-link & Cloud API)
                  </option>
                  <option value="paused">Paused</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>
                  Global Announcement Banner (Optional)
                </label>
                <input
                  type="text"
                  value={form.announcement_banner}
                  onChange={(e) =>
                    setForm({ ...form, announcement_banner: e.target.value })
                  }
                  placeholder="Sunday 12 PM All-India Test registration open!"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving || loading}
                className={`${PRIMARY_BTN_CLASS} w-full py-3`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {saving
                    ? "Saving & Broadcasting..."
                    : "Save App Download Link & Settings"}
                </span>
              </button>
            </div>
          </form>
        </AdminCard>

        {/* Integrations & Weekly Cron Control Card */}
        <div className="space-y-6 lg:col-span-5">
          <AdminCard className="p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <RefreshCw className="h-5 w-5 text-[#00B79E]" />
              <div>
                <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                  2027/2028 Weekly Material Auto-Refresh
                </h2>
                <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                  Vercel Cron: <code>0 2 * * 0</code> (Every Sunday 02:00 UTC)
                </p>
              </div>
            </div>

            <div className="mb-4 rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-3.5 text-xs leading-relaxed text-[#425552] dark:border-[#2C3332] dark:bg-[#141717] dark:text-[#9AA8A5]">
              Automatically checks official NCERT Class 11 & 12 textbook links,
              NTA JEE Main/Advanced bulletins, NEET UG syllabus updates, and
              IISER IAT / NEST archives, recording every run in{" "}
              <code>weekly_sync_logs</code>.
            </div>

            <button
              type="button"
              onClick={handleTriggerSync}
              disabled={triggeringSync}
              className={`${PRIMARY_BTN_CLASS} w-full`}
            >
              <Play className="h-4 w-4" />
              <span>
                {triggeringSync
                  ? "Running 2027/2028 Material Sync..."
                  : "Trigger Weekly Sync Now"}
              </span>
            </button>
          </AdminCard>

          <AdminCard className="p-6">
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#00B79E]" />
              <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                Server Integrations Health
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {[
                { label: "Supabase Admin", ok: integrations?.supabase },
                { label: "Cloudinary API", ok: integrations?.cloudinary },
                { label: "Razorpay Server", ok: integrations?.razorpay },
                { label: "Gemini 2.5 AI", ok: integrations?.gemini },
                { label: "WhatsApp Cloud", ok: integrations?.whatsapp },
                { label: "Cron Secret", ok: integrations?.cronSecret },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] px-3 py-2.5 dark:border-[#2C3332] dark:bg-[#141717]"
                >
                  <span className="font-medium text-[#011338] dark:text-[#F1F5F4]">
                    {item.label}
                  </span>
                  <StatusBadge tone={item.ok ? "emerald" : "amber"}>
                    {item.ok ? "Ready" : "Optional"}
                  </StatusBadge>
                </div>
              ))}
            </div>
          </AdminCard>
        </div>
      </div>

      {/* Weekly Sync Execution Logs */}
      <AdminCard className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#DDE7E4] px-6 py-4 dark:border-[#282E2D]">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-[#00B79E]" />
            <div>
              <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                Weekly 2027/2028 Sync Execution Logs ({syncLogs.length})
              </h2>
              <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                Audit trail of scheduled cron jobs and manual admin syncs
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadSettings}
            className={SECONDARY_BTN_CLASS}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {syncLogs.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#556966]">
            No sync runs recorded yet. Click &ldquo;Trigger Weekly Sync
            Now&rdquo; above to run and record an immediate verification.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#DDE7E4] bg-[#F7FAF9] text-[11px] uppercase tracking-wider text-[#556966] dark:border-[#282E2D] dark:bg-[#141717] dark:text-[#9AA8A5]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Run Timestamp</th>
                  <th className="px-5 py-3 font-semibold">Exam Cycle</th>
                  <th className="px-5 py-3 font-semibold">Items Added</th>
                  <th className="px-5 py-3 font-semibold">Items Verified</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F2] dark:divide-[#242929]">
                {syncLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-5 py-3.5 font-medium tabular-nums text-[#011338] dark:text-[#F1F5F4]">
                      {formatDateTime(log.ran_at)}
                    </td>
                    <td className="px-5 py-3.5 font-semibold">
                      {log.exam_cycle}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-[#009984] font-semibold">
                      +{log.items_added}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums">
                      {log.items_verified}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        tone={log.status === "success" ? "emerald" : "amber"}
                      >
                        {log.status}
                      </StatusBadge>
                    </td>
                    <td className="px-5 py-3.5 max-w-xs truncate font-mono text-[11px] text-[#556966] dark:text-[#9AA8A5]">
                      {log.details ? JSON.stringify(log.details) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
