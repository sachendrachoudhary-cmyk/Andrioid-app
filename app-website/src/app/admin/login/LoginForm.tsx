"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { SunMoonThemeToggle } from "@/components/ui/sun-moon-theme-toggle";
import { INPUT_CLASS, LABEL_CLASS, PRIMARY_BTN_CLASS } from "../_components/ui";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [migrationWarning, setMigrationWarning] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (data.migrationRequired) {
        setMigrationWarning(true);
      }

      if (!res.ok || !data.authenticated) {
        setError(
          data.error || "Invalid admin credentials. Unauthorized access blocked."
        );
        setLoading(false);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error while verifying admin credentials.");
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-[#F7FAF9] px-4 py-8 text-[#011338] dark:bg-[#111313] dark:text-[#F1F5F4]">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00B79E]/30 bg-[#E6F8F5] text-[#009984] dark:border-[#00B79E]/35 dark:bg-[#00B79E]/15 dark:text-[#3CD8C0]">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-base font-extrabold tracking-tight text-[#011338] dark:text-[#F1F5F4]">
              GYAVU
            </p>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#009984] dark:text-[#3CD8C0]">
              Restricted Admin Portal
            </p>
          </div>
        </div>
        <SunMoonThemeToggle
          defaultTheme="light"
          storageKey="gyavu-theme"
          size={40}
        />
      </div>

      <div className="mx-auto my-8 w-full max-w-md">
        <div className="rounded-3xl border border-[#DDE7E4] bg-[#FFFFFF] p-7 shadow-editorial dark:border-[#282E2D] dark:bg-[#191C1C] sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#00B79E]/30 bg-[#E6F8F5] text-[#009984] dark:border-[#00B79E]/35 dark:bg-[#00B79E]/15 dark:text-[#3CD8C0]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#011338] dark:text-[#F1F5F4]">
                Admin Sign In
              </h1>
              <p className="text-xs text-[#556966] dark:text-[#9AA8A5]">
                Verified against Supabase audit logs & HMAC-SHA256 session
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-xs font-medium text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {migrationWarning && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-3 text-xs text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Supabase tables are not migrated yet. Strict fallback admin
                verification is active; run <code>supabase/schema.sql</code> for
                full DB audit logging.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className={LABEL_CLASS}>
                Admin Email / Identifier
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F827F]" />
                <input
                  id="admin-email"
                  name="email"
                  type="text"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin identifier"
                  className={`${INPUT_CLASS} pl-10`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className={LABEL_CLASS}>
                Admin Password
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F827F]" />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className={`${INPUT_CLASS} pl-10 pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#637774] hover:text-[#011338] dark:text-[#9AA8A5] dark:hover:text-[#F1F5F4]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`${PRIMARY_BTN_CLASS} mt-2 w-full py-3`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>
                {loading
                  ? "Verifying Credentials..."
                  : "Authenticate & Enter Console"}
              </span>
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] px-4 py-3 text-xs leading-relaxed text-[#4F6360] dark:border-[#2C3332] dark:bg-[#141717] dark:text-[#9AA8A5]">
            All authentication attempts (success and failed) are recorded in{" "}
            <span className="font-mono font-medium text-[#011338] dark:text-[#F1F5F4]">
              login_logs
            </span>
            . Unauthorized sessions are automatically rejected at both page and
            API layers.
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-[#6B7E7B] dark:text-[#7D8C89]">
        GYAVU Operations Console · Hidden Internal Route · 2027–2028 Academic
        Platform
      </p>
    </div>
  );
}
