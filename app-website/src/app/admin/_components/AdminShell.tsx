"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  Image as ImageIcon,
  LogOut,
  Menu,
  Settings,
  Shield,
  TicketPercent,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { SunMoonThemeToggle } from "@/components/ui/sun-moon-theme-toggle";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefix?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: BarChart3, matchPrefix: false },
  {
    label: "Users & Linkage",
    href: "/admin/users",
    icon: Users,
    matchPrefix: true,
  },
  {
    label: "Teachers",
    href: "/admin/teachers",
    icon: UserCheck,
    matchPrefix: true,
  },
  {
    label: "Students",
    href: "/admin/students",
    icon: GraduationCap,
    matchPrefix: true,
  },
  {
    label: "Courses",
    href: "/admin/courses",
    icon: BookOpen,
    matchPrefix: true,
  },
  {
    label: "Discount Codes",
    href: "/admin/discounts",
    icon: TicketPercent,
    matchPrefix: true,
  },
  {
    label: "All-India Tests",
    href: "/admin/tests",
    icon: ClipboardCheck,
    matchPrefix: true,
  },
  {
    label: "Media Library",
    href: "/admin/media",
    icon: ImageIcon,
    matchPrefix: true,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    matchPrefix: true,
  },
];

export function AdminShell({
  adminEmail,
  pageTitle,
  pageSubtitle,
  children,
}: {
  adminEmail: string;
  pageTitle: string;
  pageSubtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (item: NavItem) => {
    if (!item.matchPrefix) {
      return pathname === item.href;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-[#DDE7E4] px-5 py-5 dark:border-[#282E2D]">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00B79E]/30 bg-[#E6F8F5] text-[#009984] dark:border-[#00B79E]/35 dark:bg-[#00B79E]/15 dark:text-[#3CD8C0]">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <span className="block font-display text-base font-extrabold tracking-tight text-[#011338] dark:text-[#F1F5F4]">
                GYAVU
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-widest text-[#009984] dark:text-[#3CD8C0]">
                Admin Console
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-[#526562] hover:bg-[#EEF4F2] dark:text-[#9AA8A5] dark:hover:bg-[#232727] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "border border-[#00B79E]/30 bg-[#E6F8F5] font-semibold text-[#007D6C] dark:border-[#00B79E]/35 dark:bg-[#00B79E]/15 dark:text-[#3EDAC2]"
                    : "border border-transparent text-[#3D524F] hover:bg-[#F7FAF9] hover:text-[#011338] dark:text-[#9AA8A5] dark:hover:bg-[#202424] dark:hover:text-[#F1F5F4]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active
                      ? "text-[#00B79E]"
                      : "text-[#637875] dark:text-[#869491]"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#DDE7E4] p-4 dark:border-[#282E2D]">
        <div className="mb-3 rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] px-3.5 py-2.5 dark:border-[#2C3332] dark:bg-[#141717]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5B706D] dark:text-[#8A9996]">
            Authenticated Admin
          </p>
          <p className="mt-0.5 truncate text-xs font-semibold text-[#011338] dark:text-[#F1F5F4]">
            {adminEmail}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-500/20 disabled:opacity-60 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300"
        >
          <LogOut className="h-4 w-4" />
          <span>{loggingOut ? "Signing out..." : "Sign Out Securely"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7FAF9] text-[#011338] dark:bg-[#111313] dark:text-[#F1F5F4]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[#DDE7E4] bg-[#FFFFFF] dark:border-[#282E2D] dark:bg-[#191C1C] lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-[#111313]/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 border-r border-[#DDE7E4] bg-[#FFFFFF] dark:border-[#282E2D] dark:bg-[#191C1C]">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-[#DDE7E4] bg-[#FFFFFF]/95 backdrop-blur-md dark:border-[#282E2D] dark:bg-[#191C1C]/95">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] p-2 text-[#011338] hover:bg-[#EEF4F2] dark:border-[#2C3332] dark:bg-[#202424] dark:text-[#F1F5F4] lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-lg font-extrabold tracking-tight text-[#011338] dark:text-[#F1F5F4] sm:text-xl">
                  {pageTitle}
                </h1>
                {pageSubtitle && (
                  <p className="truncate text-xs text-[#556966] dark:text-[#9AA8A5]">
                    {pageSubtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="hidden items-center gap-1.5 rounded-full border border-[#00B79E]/30 bg-[#E6F8F5] px-3 py-1 text-xs font-semibold text-[#007D6C] dark:border-[#00B79E]/30 dark:bg-[#00B79E]/15 dark:text-[#3EDAC2] sm:inline-flex">
                <span className="h-2 w-2 rounded-full bg-[#00B79E]" />
                2027–2028 Cycle
              </span>
              <SunMoonThemeToggle
                defaultTheme="light"
                storageKey="gyavu-theme"
                size={38}
              />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
