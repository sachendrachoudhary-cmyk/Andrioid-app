"use client";

import * as React from "react";
import {
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Layers,
  Target,
  TrendingUp,
  Volume2,
  WifiOff,
} from "lucide-react";

type ScreenKey = "dashboard" | "ncert" | "doubt" | "liveTest";

const SCREEN_TABS: Array<{
  key: ScreenKey;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "dashboard", label: "Student Home", shortLabel: "Home", icon: Compass },
  { key: "ncert", label: "NCERT & Voice", shortLabel: "NCERT", icon: BookOpen },
  { key: "doubt", label: "AI Scanner", shortLabel: "AI Scan", icon: Camera },
  { key: "liveTest", label: "Sunday Test", shortLabel: "Live Test", icon: Target },
];

export function PhoneShowcase() {
  const [active, setActive] = React.useState<ScreenKey>("dashboard");
  const [tilt, setTilt] = React.useState({ rx: 4, ry: -9 });
  const frameRef = React.useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.max(-10, Math.min(10, -py * 16)),
      ry: Math.max(-14, Math.min(14, px * 20)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 4, ry: -9 });
  };

  return (
    <div className="relative z-10 flex flex-col items-center">
      {/* Interactive Screen Switcher */}
      <div
        role="tablist"
        aria-label="GYAVU mobile app previews"
        className="mb-5 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#DCE8E4] bg-white/95 p-1.5 shadow-editorial backdrop-blur-sm dark:border-[#2A3030] dark:bg-[#191C1C]/95"
      >
        {SCREEN_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = active === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                isActive
                  ? "bg-[#00B79E] text-white shadow-sm"
                  : "text-[#4C5F73] hover:bg-[#EEF4F2] hover:text-[#011338] dark:text-[#9BA9A7] dark:hover:bg-[#232828] dark:hover:text-[#F2F6F5]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* 3D Tilted Industrial Alabaster / Matte Graphite Phone Shell */}
      <div
        ref={frameRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="w-full max-w-[334px]"
        style={{ perspective: "1200px" }}
      >
        <div
          className="relative rounded-[38px] border-[6px] border-[#E4ECE9] bg-[#F7FAF9] p-2.5 shadow-[0_28px_60px_-20px_rgba(1,19,56,0.18)] transition-transform duration-300 ease-out dark:border-[#2B3131] dark:bg-[#191C1C] dark:shadow-[0_28px_60px_-20px_rgba(0,0,0,0.45)]"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          {/* Speaker notch bar */}
          <div className="mx-auto mb-2 h-1.5 w-16 rounded-full bg-[#DCE8E4] dark:bg-[#2F3636]" />

          {/* Screen Viewport */}
          <div className="overflow-hidden rounded-[26px] border border-[#DCE8E4] bg-white dark:border-[#2A3030] dark:bg-[#141717]">
            {/* App Top Bar */}
            <div className="flex items-center justify-between border-b border-[#EEF4F2] bg-[#F7FAF9] px-3.5 py-2.5 dark:border-[#242A2A] dark:bg-[#191C1C]">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00B79E] text-[10px] font-bold text-white">
                  AR
                </div>
                <div>
                  <p className="text-[11px] font-bold leading-tight text-[#011338] dark:text-[#F2F6F5]">
                    Aarav Sharma
                  </p>
                  <p className="text-[9px] text-[#586A7D] dark:text-[#8E9D9B]">
                    Class 12 · JEE + IISER
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#CBECE6] bg-[#E6F8F5] px-2 py-0.5 text-[9px] font-bold text-[#007D6B] dark:border-[#1E4B44] dark:bg-[#152D29] dark:text-[#4AE0C9]">
                2027-28
              </span>
            </div>

            {/* Active Screen Content */}
            <div className="min-h-[430px] p-3.5">
              {active === "dashboard" && <DashboardScreen />}
              {active === "ncert" && <NcertScreen />}
              {active === "doubt" && <DoubtScannerScreen />}
              {active === "liveTest" && <LiveTestScreen />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardScreen() {
  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl border border-[#DCE8E4] bg-[#F7FAF9] dark:border-[#2A3030] dark:bg-[#1D2121]">
        <img
          src="/images/welcome-student.jpg"
          alt="GYAVU student studying at desk"
          className="h-28 w-full object-cover"
        />
        <div className="p-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#008F7B] dark:text-[#4AE0C9]">
              Weekly Focus
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#4C5F73] dark:text-[#9BA9A7]">
              <Clock className="h-3 w-3 text-[#00B79E]" />
              14-day streak
            </span>
          </div>
          <p className="mt-1 font-display text-sm font-bold text-[#011338] dark:text-[#F2F6F5]">
            3 chapters synced for Sunday Test
          </p>
        </div>
      </div>

      {/* Subject Progress */}
      <div className="rounded-2xl border border-[#DCE8E4] bg-white p-3 dark:border-[#2A3030] dark:bg-[#191C1C]">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-bold text-[#011338] dark:text-[#F2F6F5]">
            PCMB Syllabus Mastery
          </span>
          <span className="text-[10px] font-semibold text-[#009984]">74%</span>
        </div>
        <div className="space-y-2">
          {[
            { name: "Physics · Ray Optics", pct: 82 },
            { name: "Chemistry · Equilibrium", pct: 71 },
            { name: "Maths · Definite Integrals", pct: 68 },
          ].map((item) => (
            <div key={item.name}>
              <div className="mb-1 flex justify-between text-[10px] text-[#4C5F73] dark:text-[#9BA9A7]">
                <span>{item.name}</span>
                <span className="font-semibold text-[#011338] dark:text-[#E5ECEB]">
                  {item.pct}%
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[#EEF4F2] dark:bg-[#262C2C]">
                <div
                  className="h-full rounded-full bg-[#00B79E]"
                  style={{ width: `${item.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sunday Test Reminder Pill */}
      <div className="flex items-center justify-between rounded-xl border border-[#CBECE6] bg-[#E6F8F5] px-3 py-2.5 dark:border-[#1E4B44] dark:bg-[#152D29]">
        <div>
          <p className="text-[11px] font-bold text-[#011338] dark:text-[#E8F8F5]">
            Sunday All-India Live Test
          </p>
          <p className="text-[10px] text-[#35635D] dark:text-[#8DD8CC]">
            12:00 PM IST · 100 Marks · Personalized
          </p>
        </div>
        <Target className="h-4 w-4 shrink-0 text-[#009984] dark:text-[#4AE0C9]" />
      </div>
    </div>
  );
}

function NcertScreen() {
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-[#DCE8E4] bg-[#F7FAF9] p-3 dark:border-[#2A3030] dark:bg-[#1D2121]">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#011338] border border-[#DCE8E4] dark:border-[#2F3636] dark:bg-[#191C1C] dark:text-[#E5ECEB]">
            <FileText className="h-3 w-3 text-[#00B79E]" />
            NCERT Class 12 · Ch. 9
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#008F7B] dark:text-[#4AE0C9]">
            <WifiOff className="h-3 w-3" />
            Offline Ready
          </span>
        </div>
        <h4 className="mt-2 font-display text-sm font-bold text-[#011338] dark:text-[#F2F6F5]">
          Ray Optics & Optical Instruments
        </h4>
        <p className="mt-1 text-[11px] leading-relaxed text-[#4C5F73] dark:text-[#9BA9A7]">
          Lens maker&apos;s formula: 1/f = (n₂₁ − 1)(1/R₁ − 1/R₂). Verified
          diagram, 12-year PYQs & formula cheat sheet attached.
        </p>
      </div>

      {/* Voice Agent Reading Strip */}
      <div className="rounded-2xl border border-[#CBECE6] bg-[#E6F8F5] p-3 dark:border-[#1E4B44] dark:bg-[#152D29]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#00B79E] text-white">
              <Volume2 className="h-3.5 w-3.5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-[#011338] dark:text-[#F2F6F5]">
                Voice Agent Active
              </p>
              <p className="text-[9px] text-[#35635D] dark:text-[#8DD8CC]">
                Reading Section 9.5 · 1.1x speed
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-[#008F7B] dark:text-[#4AE0C9]">
            04:18
          </span>
        </div>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/80 dark:bg-[#233E39]">
          <div className="h-full w-3/5 rounded-full bg-[#00B79E]" />
        </div>
      </div>

      {/* Resource Tiles */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { title: "Official PDF", sub: "NCERT Verified", icon: BookOpen },
          { title: "Cheat Sheet", sub: "18 Key Formulas", icon: Layers },
          { title: "PYQ Archive", sub: "JEE · NEET · IAT", icon: Award },
          { title: "Flashcards", sub: "Active Recall", icon: CheckCircle2 },
        ].map((tile) => {
          const Icon = tile.icon;
          return (
            <div
              key={tile.title}
              className="rounded-xl border border-[#DCE8E4] bg-white p-2.5 dark:border-[#2A3030] dark:bg-[#191C1C]"
            >
              <Icon className="h-3.5 w-3.5 text-[#00B79E]" />
              <p className="mt-1.5 text-[11px] font-bold text-[#011338] dark:text-[#F2F6F5]">
                {tile.title}
              </p>
              <p className="text-[9px] text-[#586A7D] dark:text-[#9BA9A7]">
                {tile.sub}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DoubtScannerScreen() {
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-2xl border border-[#DCE8E4] bg-[#F7FAF9] dark:border-[#2A3030] dark:bg-[#1D2121]">
        <img
          src="/images/doubt-scanner.jpg"
          alt="Scanning a physics textbook numerical with GYAVU AI"
          className="h-32 w-full object-cover"
        />
        <div className="flex items-center justify-between px-3 py-2">
          <span className="text-[10px] font-semibold text-[#011338] dark:text-[#F2F6F5]">
            Physics · Electromagnetic Induction
          </span>
          <span className="rounded-full bg-[#E6F8F5] px-2 py-0.5 text-[9px] font-bold text-[#008F7B] dark:bg-[#152D29] dark:text-[#4AE0C9]">
            Solved in 1.8s
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-[#DCE8E4] bg-white p-3 dark:border-[#2A3030] dark:bg-[#191C1C]">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#008F7B] dark:text-[#4AE0C9]">
          Step-by-Step Solution
        </p>
        <ol className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-[#36495C] dark:text-[#B4C0BE]">
          <li>
            <strong className="text-[#011338] dark:text-[#F2F6F5]">1.</strong>{" "}
            Flux Φ(t) = 4t² + 2t + 5 mWb
          </li>
          <li>
            <strong className="text-[#011338] dark:text-[#F2F6F5]">2.</strong>{" "}
            Faraday&apos;s Law: |ε| = |dΦ/dt| = 8t + 2
          </li>
          <li>
            <strong className="text-[#011338] dark:text-[#F2F6F5]">3.</strong>{" "}
            Substitute t = 2 s ⇒ |ε| ={" "}
            <span className="font-bold text-[#009984]">18 mV</span>
          </li>
        </ol>
        <div className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-[#F7FAF9] px-2.5 py-1.5 text-[10px] text-[#4C5F73] dark:bg-[#222727] dark:text-[#9BA9A7]">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#00B79E]" />
          Saved to your Revision Notebook & Flashcards
        </div>
      </div>
    </div>
  );
}

function LiveTestScreen() {
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-[#DCE8E4] bg-[#F7FAF9] p-3.5 dark:border-[#2A3030] dark:bg-[#1D2121]">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#008F7B] dark:text-[#4AE0C9]">
            All-India Result
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#011338] dark:text-[#E5ECEB]">
            <TrendingUp className="h-3 w-3 text-[#00B79E]" />
            98.8%ile
          </span>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <div>
            <span className="font-display text-3xl font-extrabold text-[#011338] dark:text-[#F2F6F5]">
              84
            </span>
            <span className="text-xs font-semibold text-[#586A7D] dark:text-[#8E9D9B]">
              {" "}
              / 100 Marks
            </span>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold text-[#009984]">AIR #142</p>
            <p className="text-[9px] text-[#586A7D] dark:text-[#9BA9A7]">
              12,480 students
            </p>
          </div>
        </div>
      </div>

      {/* 1:1 Mentorship Card */}
      <div className="overflow-hidden rounded-2xl border border-[#DCE8E4] bg-white dark:border-[#2A3030] dark:bg-[#191C1C]">
        <img
          src="/images/mentorship-live.jpg"
          alt="1:1 Indian academic mentor live session"
          className="h-28 w-full object-cover"
        />
        <div className="p-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-[#011338] dark:text-[#F2F6F5]">
              1:1 Mentor Review
            </p>
            <span className="text-[11px] font-extrabold text-[#009984]">
              ₹700/hr
            </span>
          </div>
          <p className="mt-1 text-[10px] leading-relaxed text-[#4C5F73] dark:text-[#9BA9A7]">
            Auto-recommended below 50 marks. Village student scholarships &
            Unlimited Flashcards included.
          </p>
        </div>
      </div>
    </div>
  );
}
