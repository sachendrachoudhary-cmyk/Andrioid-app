"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Copy,
  Pencil,
  RefreshCw,
  TicketPercent,
  Trash2,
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
  formatDateTime,
  formatInr,
  formatShortDate,
} from "../_components/ui";

interface DiscountRecord {
  id: string;
  code: string;
  discount_percent: number;
  flat_amount: number;
  is_village_special: boolean;
  valid_from: string;
  valid_until: string | null;
  max_uses: number;
  current_uses: number;
  is_active: boolean;
  created_at: string;
}

interface UsageLogItem {
  id: string;
  code: string;
  student_name: string;
  student_email: string;
  is_village_student: boolean;
  base_amount: number;
  final_amount: number;
  saved_amount: number;
  payment_status: string;
  used_at: string;
}

function generateRandomCode(prefix: "GYAVU" | "VILLAGE"): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${suffix}`;
}

function toLocalDateInput(iso: string | null | undefined, fallbackOffsetDays = 0): string {
  const d = iso ? new Date(iso) : new Date(Date.now() + fallbackOffsetDays * 86400_000);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function DiscountsClient() {
  const [discounts, setDiscounts] = useState<DiscountRecord[]>([]);
  const [usageLogs, setUsageLogs] = useState<UsageLogItem[]>([]);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [mode, setMode] = useState<"percent" | "flat">("percent");
  const [value, setValue] = useState("25");
  const [isVillageSpecial, setIsVillageSpecial] = useState(false);
  const [validFrom, setValidFrom] = useState(() => toLocalDateInput(null, 0));
  const [validUntil, setValidUntil] = useState(() => toLocalDateInput(null, 60));
  const [maxUses, setMaxUses] = useState("500");
  const [isActive, setIsActive] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState<DiscountRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/discounts", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const data = await res.json();
      setMigrationRequired(Boolean(data.migrationRequired));
      setDiscounts(data.discounts ?? []);
      setUsageLogs(data.usageLogs ?? []);
    } catch {
      setToast({ type: "error", message: "Failed to load discount codes." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function applyVillagePreset() {
    setCode(generateRandomCode("VILLAGE"));
    setIsVillageSpecial(true);
    setMode("percent");
    setValue("50");
    setMaxUses("2500");
    setIsActive(true);
  }

  function resetForm() {
    setEditingId(null);
    setCode("");
    setMode("percent");
    setValue("25");
    setIsVillageSpecial(false);
    setValidFrom(toLocalDateInput(null, 0));
    setValidUntil(toLocalDateInput(null, 60));
    setMaxUses("500");
    setIsActive(true);
  }

  function startEdit(d: DiscountRecord) {
    setEditingId(d.id);
    setCode(d.code);
    if (Number(d.discount_percent) > 0) {
      setMode("percent");
      setValue(String(d.discount_percent));
    } else {
      setMode("flat");
      setValue(String(d.flat_amount));
    }
    setIsVillageSpecial(Boolean(d.is_village_special));
    setValidFrom(toLocalDateInput(d.valid_from, 0));
    setValidUntil(toLocalDateInput(d.valid_until, 60));
    setMaxUses(String(d.max_uses ?? 500));
    setIsActive(Boolean(d.is_active));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) {
      setToast({ type: "error", message: "Generate or enter a discount code." });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        id: editingId ?? undefined,
        code: code.trim().toUpperCase(),
        discount_percent: mode === "percent" ? Number(value || 0) : 0,
        flat_amount: mode === "flat" ? Number(value || 0) : 0,
        is_village_special: isVillageSpecial,
        valid_from: validFrom ? new Date(`${validFrom}T00:00:00Z`).toISOString() : undefined,
        valid_until: validUntil ? new Date(`${validUntil}T23:59:59Z`).toISOString() : undefined,
        max_uses: Number(maxUses || 100),
        is_active: isActive,
      };

      const res = await fetch("/api/admin/discounts", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: json.error || "Failed to save discount code.",
        });
      } else {
        setToast({
          type: "success",
          message: editingId
            ? `Updated code ${payload.code}.`
            : `Created discount code ${payload.code} in Supabase.`,
        });
        resetForm();
        await loadData();
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(d: DiscountRecord) {
    const res = await fetch("/api/admin/discounts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: d.id, is_active: !d.is_active }),
    });
    if (res.ok) {
      setToast({
        type: "success",
        message: `${d.code} is now ${!d.is_active ? "Active" : "Paused"}.`,
      });
      await loadData();
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/discounts?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setToast({
          type: "success",
          message: `Deleted discount code ${deleteTarget.code}.`,
        });
        setDeleteTarget(null);
        await loadData();
      }
    } finally {
      setDeleting(false);
    }
  }

  function getTimelineStatus(d: DiscountRecord): {
    label: string;
    tone: "emerald" | "amber" | "rose" | "neutral";
  } {
    if (!d.is_active) return { label: "Paused", tone: "neutral" };
    const now = Date.now();
    if (d.valid_from && new Date(d.valid_from).getTime() > now) {
      return { label: "Scheduled", tone: "amber" };
    }
    if (d.valid_until && new Date(d.valid_until).getTime() < now) {
      return { label: "Expired", tone: "rose" };
    }
    if (d.current_uses >= d.max_uses) {
      return { label: "Exhausted", tone: "rose" };
    }
    return { label: "Active", tone: "emerald" };
  }

  return (
    <div className="space-y-6">
      <MigrationNotice visible={migrationRequired} />

      {/* Generator & Editor Card */}
      <AdminCard className="p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <TicketPercent className="h-5 w-5 text-[#00B79E]" />
            <div>
              <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
                {editingId
                  ? `Edit Discount Code (${code})`
                  : "Discount Code Studio & Random Generator"}
              </h2>
              <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                Validates automatically inside Razorpay mentorship checkout
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCode(generateRandomCode("GYAVU"))}
              className={SECONDARY_BTN_CLASS}
            >
              Generate GYAVU-XXXX
            </button>
            <button
              type="button"
              onClick={applyVillagePreset}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-500/20 dark:text-amber-300"
            >
              Village Student Preset (50% Off)
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className={LABEL_CLASS}>Discount Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="GYAVU-9X2K"
                className={`${INPUT_CLASS} font-mono font-bold uppercase`}
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>Discount Type</label>
              <select
                value={mode}
                onChange={(e) =>
                  setMode(e.target.value as "percent" | "flat")
                }
                className={INPUT_CLASS}
              >
                <option value="percent">Percentage (% Off)</option>
                <option value="flat">Flat Amount (₹ Off)</option>
              </select>
            </div>

            <div>
              <label className={LABEL_CLASS}>
                {mode === "percent" ? "Percent Off (%)" : "Flat Discount (₹)"}
              </label>
              <input
                type="number"
                required
                min={1}
                max={mode === "percent" ? 100 : 50000}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>Max Redemptions</label>
              <input
                type="number"
                min={1}
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className={LABEL_CLASS}>Valid From</label>
              <input
                type="date"
                value={validFrom}
                onChange={(e) => setValidFrom(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Expires On</label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div className="flex items-end">
              <label className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
                <input
                  type="checkbox"
                  checked={isVillageSpecial}
                  onChange={(e) => setIsVillageSpecial(e.target.checked)}
                  className="h-4 w-4 accent-[#00B79E]"
                />
                <span>Village Student Special</span>
              </label>
            </div>
            <div className="flex items-end">
              <label className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] px-3.5 py-2.5 text-xs font-semibold text-[#011338] dark:border-[#2C3332] dark:bg-[#141717] dark:text-[#F1F5F4]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#00B79E]"
                />
                <span>Active Immediately</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className={SECONDARY_BTN_CLASS}
              >
                Cancel Edit
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className={PRIMARY_BTN_CLASS}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Discount Code"
                    : "Save Discount Code"}
              </span>
            </button>
          </div>
        </form>
      </AdminCard>

      {/* Active & Expired Codes Table */}
      <AdminCard className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#DDE7E4] px-6 py-4 dark:border-[#282E2D]">
          <div>
            <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
              All Discount Codes ({discounts.length})
            </h2>
            <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
              Toggle status, copy code, edit validity timeline, or delete
            </p>
          </div>
          <button
            type="button"
            onClick={loadData}
            className={SECONDARY_BTN_CLASS}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#DDE7E4] bg-[#F7FAF9] text-xs uppercase tracking-wider text-[#556966] dark:border-[#282E2D] dark:bg-[#141717] dark:text-[#9AA8A5]">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Code</th>
                <th className="px-5 py-3.5 font-semibold">Benefit</th>
                <th className="px-5 py-3.5 font-semibold">Validity Timeline</th>
                <th className="px-5 py-3.5 font-semibold">Usage</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4F2] dark:divide-[#242929]">
              {discounts.map((d) => {
                const st = getTimelineStatus(d);
                const pct = Math.min(
                  100,
                  Math.round(
                    ((d.current_uses ?? 0) / Math.max(1, d.max_uses ?? 1)) * 100
                  )
                );
                return (
                  <tr
                    key={d.id}
                    className="hover:bg-[#F7FAF9]/70 dark:hover:bg-[#202424]/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[#011338] dark:text-[#F1F5F4]">
                          {d.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(d.code);
                            setToast({
                              type: "success",
                              message: `Copied ${d.code}`,
                            });
                          }}
                          className="rounded p-1 text-[#556966] hover:text-[#009984]"
                          title="Copy code"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {d.is_village_special && (
                        <div className="mt-1">
                          <StatusBadge tone="amber">
                            Village Student Special
                          </StatusBadge>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 font-semibold tabular-nums text-[#009984] dark:text-[#3CD8C0]">
                      {Number(d.discount_percent) > 0
                        ? `${d.discount_percent}% OFF`
                        : `${formatInr(d.flat_amount)} OFF`}
                    </td>
                    <td className="px-5 py-4 text-xs tabular-nums text-[#556966] dark:text-[#9AA8A5]">
                      {formatShortDate(d.valid_from)} →{" "}
                      {d.valid_until
                        ? formatShortDate(d.valid_until)
                        : "No expiry"}
                    </td>
                    <td className="px-5 py-4">
                      <div className="w-28">
                        <p className="text-xs font-semibold tabular-nums">
                          {d.current_uses} / {d.max_uses}
                        </p>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF4F2] dark:bg-[#242929]">
                          <div
                            className="h-full rounded-full bg-[#00B79E]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => toggleActive(d)}
                        title="Click to toggle active/paused"
                      >
                        <StatusBadge tone={st.tone}>{st.label}</StatusBadge>
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(d)}
                          className="rounded-lg border border-[#DDE7E4] p-1.5 text-[#011338] hover:border-[#00B79E] dark:border-[#2C3332] dark:text-[#F1F5F4]"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(d)}
                          className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-1.5 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {discounts.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-xs text-[#556966]"
                  >
                    No discount codes created yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </AdminCard>

      {/* Usage Log */}
      <AdminCard className="p-6">
        <h2 className="font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
          Redemption & Usage Log ({usageLogs.length})
        </h2>
        <p className="mb-4 text-xs text-[#556966] dark:text-[#9AA8A5]">
          Live record of students redeeming discount codes during mentorship
          booking
        </p>

        {usageLogs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#DDE7E4] py-8 text-center text-xs text-[#556966] dark:border-[#2C3332]">
            No discount redemptions logged yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DDE7E4] text-[11px] uppercase tracking-wider text-[#556966] dark:border-[#282E2D]">
                  <th className="pb-2.5 pr-3 font-semibold">Code</th>
                  <th className="pb-2.5 pr-3 font-semibold">Student</th>
                  <th className="pb-2.5 pr-3 font-semibold">Original</th>
                  <th className="pb-2.5 pr-3 font-semibold">Saved</th>
                  <th className="pb-2.5 pr-3 font-semibold">Paid</th>
                  <th className="pb-2.5 font-semibold">Redeemed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F2] dark:divide-[#242929]">
                {usageLogs.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 pr-3 font-mono font-bold text-[#011338] dark:text-[#F1F5F4]">
                      {u.code}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="font-semibold">{u.student_name}</span>
                      {u.is_village_student && (
                        <span className="ml-1.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                          (Village)
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums">
                      {formatInr(u.base_amount)}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold tabular-nums text-[#009984]">
                      -{formatInr(u.saved_amount)}
                    </td>
                    <td className="py-2.5 pr-3 font-bold tabular-nums">
                      {formatInr(u.final_amount)}
                    </td>
                    <td className="py-2.5 tabular-nums text-[#556966] dark:text-[#9AA8A5]">
                      {formatDateTime(u.used_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Discount Code?"
        description={`Permanently delete "${deleteTarget?.code}"? Students will no longer be able to apply it at checkout.`}
        confirmLabel="Delete Code"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
