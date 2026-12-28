"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 2)} ${units[i]}`;
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatShortDate(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function AdminCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-[#DDE7E4] bg-[#FFFFFF] shadow-editorial dark:border-[#282E2D] dark:bg-[#191C1C] ${className}`}
    >
      {children}
    </div>
  );
}

export function StatusBadge({
  tone = "neutral",
  children,
}: {
  tone?: "teal" | "emerald" | "amber" | "rose" | "neutral";
  children: React.ReactNode;
}) {
  const styles: Record<string, string> = {
    teal: "border-[#00B79E]/30 bg-[#E6F8F5] text-[#007D6C] dark:border-[#00B79E]/30 dark:bg-[#00B79E]/15 dark:text-[#3EDAC2]",
    emerald:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300",
    amber:
      "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300",
    rose: "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300",
    neutral:
      "border-[#DDE7E4] bg-[#F7FAF9] text-[#425552] dark:border-[#2E3534] dark:bg-[#232727] dark:text-[#A5B4B1]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[tone]}`}
    >
      {children}
    </span>
  );
}

export function MigrationNotice({ visible }: { visible?: boolean }) {
  if (!visible) return null;
  return (
    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3.5 text-sm text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
      <div className="space-y-1">
        <p className="font-display font-semibold">
          Supabase Database Schema Migration Needed
        </p>
        <p className="text-xs leading-relaxed opacity-90">
          One or more GYAVU tables were not found in Supabase yet. Run{" "}
          <code className="rounded bg-[#FFFFFF]/70 px-1.5 py-0.5 font-mono text-[11px] dark:bg-[#191C1C]">
            Gyavu/supabase/schema.sql
          </code>{" "}
          in your Supabase SQL Editor and run the seed script to populate live
          records across all admin modules.
        </p>
      </div>
    </div>
  );
}

export interface ToastState {
  type: "success" | "error" | "info";
  message: string;
}

export function ToastBanner({
  toast,
  onClose,
}: {
  toast: ToastState | null;
  onClose: () => void;
}) {
  if (!toast) return null;
  const Icon =
    toast.type === "success"
      ? CheckCircle2
      : toast.type === "error"
        ? AlertTriangle
        : Info;
  const cls =
    toast.type === "success"
      ? "border-[#00B79E]/40 bg-[#FFFFFF] text-[#011338] dark:border-[#00B79E]/40 dark:bg-[#191C1C] dark:text-[#F1F5F4]"
      : toast.type === "error"
        ? "border-rose-500/40 bg-[#FFFFFF] text-rose-800 dark:border-rose-400/40 dark:bg-[#191C1C] dark:text-rose-200"
        : "border-[#DDE7E4] bg-[#FFFFFF] text-[#011338] dark:border-[#2E3534] dark:bg-[#191C1C] dark:text-[#F1F5F4]";

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-md">
      <div
        className={`flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-editorial-hover ${cls}`}
      >
        <Icon
          className={`mt-0.5 h-5 w-5 shrink-0 ${
            toast.type === "success"
              ? "text-[#00B79E]"
              : toast.type === "error"
                ? "text-rose-600 dark:text-rose-400"
                : "text-[#00B79E]"
          }`}
        />
        <p className="text-sm font-medium leading-snug">{toast.message}</p>
        <button
          type="button"
          onClick={onClose}
          className="ml-2 rounded-lg p-1 opacity-70 transition hover:opacity-100"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Delete",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111313]/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-[#DDE7E4] bg-[#FFFFFF] p-6 shadow-editorial-hover dark:border-[#282E2D] dark:bg-[#191C1C]">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-lg font-bold text-[#011338] dark:text-[#F1F5F4]">
              {title}
            </h3>
            <p className="text-sm leading-relaxed text-[#526562] dark:text-[#9AA8A5]">
              {description}
            </p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] px-4 py-2 text-sm font-medium text-[#011338] transition hover:bg-[#EEF4F2] dark:border-[#2E3534] dark:bg-[#202424] dark:text-[#F1F5F4] dark:hover:bg-[#282E2D]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
          >
            {busy ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export const INPUT_CLASS =
  "w-full rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] px-3.5 py-2.5 text-sm text-[#011338] placeholder:text-[#748784] focus:border-[#00B79E] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#00B79E]/20 dark:border-[#2C3332] dark:bg-[#141717] dark:text-[#F1F5F4] dark:placeholder:text-[#6E7D7A] dark:focus:border-[#00B79E] dark:focus:bg-[#191C1C]";

export const LABEL_CLASS =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4D615E] dark:text-[#9AA8A5]";

export const PRIMARY_BTN_CLASS =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#00B79E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#009984] disabled:cursor-not-allowed disabled:opacity-60";

export const SECONDARY_BTN_CLASS =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDE7E4] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#011338] transition hover:bg-[#F7FAF9] disabled:opacity-60 dark:border-[#2E3534] dark:bg-[#202424] dark:text-[#F1F5F4] dark:hover:bg-[#272C2C]";
