"use client";

import * as React from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Download,
  FileText,
  GraduationCap,
  Layers,
  Menu,
  RefreshCw,
  ShieldCheck,
  Target,
  TrendingUp,
  Users,
  Volume2,
  WifiOff,
  X,
} from "lucide-react";
import { SunMoonThemeToggle } from "@/components/ui/sun-moon-theme-toggle";
import { HeroThreeScene } from "@/components/landing/HeroThreeScene";
import { PhoneShowcase } from "@/components/landing/PhoneShowcase";

export interface AppPublicConfig {
  app_download_link: string;
  exam_cycle: string;
  sunday_test_schedule: string;
  mentorship_rate_inr_per_hour: number;
}

const EXAM_TRACKS = [
  { code: "Class 11", detail: "NCERT PCMB Foundations" },
  { code: "Class 12", detail: "Boards + Derivations" },
  { code: "JEE Main", detail: "NTA Pattern + PYQs" },
  { code: "JEE Advanced", detail: "Multi-Concept Drills" },
  { code: "NEET UG", detail: "NCERT Line-by-Line Bio" },
  { code: "IISER IAT", detail: "Research Aptitude PCMB" },
  { code: "NEST (NISER)", detail: "Analytical Science Bank" },
  { code: "BSc–MSc Dual", detail: "Core Science Pathways" },
];

const SUBJECT_PILLARS = [
  {
    name: "Physics",
    chapters: "29 NCERT Chapters",
    highlights: [
      "Official Class 11 & 12 NCERT PDFs + Offline Pack",
      "Free-body, Ray Optics & Circuit Diagrams",
      "Derivations, Formula Cheat Sheets & 12-yr PYQs",
    ],
  },
  {
    name: "Chemistry",
    chapters: "24 NCERT Chapters",
    highlights: [
      "Physical numericals, Organic pathways & Inorganic tables",
      "Named reaction mechanisms & VSEPR geometry maps",
      "Chapter-wise Active Recall Flashcard Decks",
    ],
  },
  {
    name: "Mathematics",
    chapters: "27 NCERT Chapters",
    highlights: [
      "Calculus, Vectors, Conics & Probability Practice Sets",
      "Step-by-step JEE Main, Advanced & IAT solutions",
      "Rapid-revision identity & theorem cheat sheets",
    ],
  },
  {
    name: "Biology",
    chapters: "35 NCERT Chapters",
    highlights: [
      "NEET & IISER line-by-line NCERT concept notes",
      "Labeled cell, genetics & physiology diagrams",
      "Voice Agent narration for hands-free chapter review",
    ],
  },
];

const ECOSYSTEM_ROLES = [
  {
    role: "Student Workspace",
    icon: GraduationCap,
    summary:
      "One distraction-free mobile study desk uniting NCERT PDFs, Voice Agent audio reading, offline downloads, AI photo doubt solving, flashcards, and Sunday All-India live tests.",
    points: [
      "1,200+ verified PCMB study items & 500+ PYQs (2015–2026)",
      "Weekly personalized 100-mark Sunday live test from studied chapters",
      "1:1 mentor booking with instant Unlimited Flashcards unlock",
    ],
  },
  {
    role: "Teacher Portal",
    icon: BookOpen,
    summary:
      "Purpose-built faculty workspace for verified Indian educators to manage paid 1:1 students, publish notes, conduct Google Meet classes, and review Sunday test sheets.",
    points: [
      "Live roster of connected paid students & mentorship schedules",
      "Instant Google Meet session links & structured study notes upload",
      "Direct notification feed for new bookings and student doubts",
    ],
  },
  {
    role: "Parent Dashboard",
    icon: Users,
    summary:
      "Transparent, calm weekly visibility for parents into chapter completion, Sunday All-India rank progress, and mentorship recommendations — without nagging.",
    points: [
      "Strictly linked private view of your child's weekly study hours",
      "Sunday 100-mark score trend & national percentile breakdown",
      "Optional WhatsApp & in-app weekly academic progress summaries",
    ],
  },
];

export function LandingExperience({
  initialConfig,
}: {
  initialConfig: AppPublicConfig;
}) {
  const [config, setConfig] = React.useState<AppPublicConfig>(initialConfig);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    fetch("/api/mobile/app-config", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.app_download_link) return;
        setConfig({
          app_download_link: data.app_download_link,
          exam_cycle: data.exam_cycle || initialConfig.exam_cycle,
          sunday_test_schedule:
            data.sunday_test_schedule || initialConfig.sunday_test_schedule,
          mentorship_rate_inr_per_hour:
            data.mentorship_rate_inr_per_hour || 700,
        });
      })
      .catch(() => {
        // retain SSR initialConfig silently
      });
    return () => {
      active = false;
    };
  }, [initialConfig]);

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#011338] dark:bg-[#111313] dark:text-[#F2F6F5]">
      {/* Sticky Minimal Editorial Navbar (Strictly NO Admin Panel link) */}
      <header className="sticky top-0 z-40 border-b border-[#DCE8E4]/90 bg-white/90 backdrop-blur-md dark:border-[#262C2C] dark:bg-[#111313]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 focus:outline-none"
            aria-label="GYAVU Home"
          >
            <span className="inline-flex items-center rounded-xl transition-colors dark:bg-white dark:px-2.5 dark:py-1">
              <img
                src="/images/gyavu-logo.png"
                alt="GYAVU"
                className="h-8 w-auto sm:h-9"
              />
            </span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-sm font-medium text-[#4C5F73] md:flex dark:text-[#A4B2B0]"
          >
            <a
              href="#curriculum"
              className="transition-colors hover:text-[#011338] dark:hover:text-[#F2F6F5]"
            >
              Curriculum
            </a>
            <a
              href="#features"
              className="transition-colors hover:text-[#011338] dark:hover:text-[#F2F6F5]"
            >
              AI &amp; Live Tests
            </a>
            <a
              href="#mentorship"
              className="transition-colors hover:text-[#011338] dark:hover:text-[#F2F6F5]"
            >
              1:1 Mentorship
            </a>
            <a
              href="#ecosystem"
              className="transition-colors hover:text-[#011338] dark:hover:text-[#F2F6F5]"
            >
              Ecosystem
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <SunMoonThemeToggle
              defaultTheme="light"
              storageKey="gyavu-theme"
              size={38}
            />
            <a
              href={config.app_download_link}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-full bg-[#00B79E] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#009984] sm:inline-flex"
            >
              <Download className="h-4 w-4" />
              Download App
            </a>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE8E4] bg-white text-[#011338] md:hidden dark:border-[#2A3030] dark:bg-[#191C1C] dark:text-[#F2F6F5]"
            >
              {mobileNavOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileNavOpen && (
          <div className="border-t border-[#DCE8E4] bg-white px-4 py-4 md:hidden dark:border-[#262C2C] dark:bg-[#161919]">
            <div className="flex flex-col gap-3 text-sm font-medium">
              <a
                href="#curriculum"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#F7FAF9] dark:hover:bg-[#212525]"
              >
                Curriculum
              </a>
              <a
                href="#features"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#F7FAF9] dark:hover:bg-[#212525]"
              >
                AI &amp; Live Tests
              </a>
              <a
                href="#mentorship"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#F7FAF9] dark:hover:bg-[#212525]"
              >
                1:1 Mentorship
              </a>
              <a
                href="#ecosystem"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#F7FAF9] dark:hover:bg-[#212525]"
              >
                Ecosystem
              </a>
              <a
                href={config.app_download_link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#00B79E] px-5 py-2.5 text-sm font-semibold text-white"
              >
                <Download className="h-4 w-4" />
                Download GYAVU App
              </a>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        {/* HERO SECTION — Editorial Typography + Three.js 3D Lattice + 3D Tilted Phone Showcase */}
        <section className="relative overflow-hidden border-b border-[#DCE8E4] bg-[#FFFFFF] dark:border-[#262C2C] dark:bg-[#111313]">
          <div className="editorial-grid-bg pointer-events-none absolute inset-0 opacity-75" />

          <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-20">
            {/* Left Editorial Column */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#CBECE6] bg-[#F7FAF9] px-3.5 py-1.5 text-xs font-semibold text-[#007D6B] dark:border-[#21453F] dark:bg-[#191C1C] dark:text-[#4AE0C9]">
                <Compass className="h-3.5 w-3.5 text-[#00B79E]" />
                <span>{config.exam_cycle} Exam Cycle · NCERT &amp; Entrance Ready</span>
              </div>

              <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-[#011338] sm:text-5xl lg:text-[58px] lg:leading-[1.06] dark:text-[#F2F6F5]">
                A clearer way to learn.
              </h1>

              <p className="mt-3 font-display text-lg font-semibold text-[#009984] sm:text-xl dark:text-[#35D4BC]">
                Learn Smarter. Rise Higher.
              </p>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4C5F73] sm:text-lg dark:text-[#A4B2B0]">
                Built for Indian Class 11 &amp; 12 PCMB, JEE, NEET, IISER IAT,
                NEST, and BSc–MSc Dual aspirants. Verified NCERT books, 500+
                PYQs, AI doubt scanning, voice-narrated offline notes, Sunday
                All-India live tests, and 1:1 mentorship in one calm mobile app.
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href={config.app_download_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#00B79E] px-7 py-3.5 text-sm font-bold text-white shadow-editorial transition-all hover:bg-[#009984] hover:shadow-editorial-hover"
                >
                  <Download className="h-4 w-4" />
                  Download GYAVU App
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <a
                  href="#curriculum"
                  className="inline-flex items-center gap-2 rounded-full border border-[#DCE8E4] bg-white px-6 py-3.5 text-sm font-semibold text-[#011338] transition-colors hover:border-[#00B79E] hover:bg-[#F7FAF9] dark:border-[#2E3535] dark:bg-[#191C1C] dark:text-[#F2F6F5] dark:hover:border-[#00B79E]"
                >
                  Explore Curriculum
                  <ArrowRight className="h-4 w-4 text-[#00B79E]" />
                </a>
              </div>

              {/* Concise Verified Metrics Strip */}
              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#DCE8E4] pt-7 dark:border-[#262C2C]">
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#011338] sm:text-3xl dark:text-[#F2F6F5]">
                    1,200+
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#586A7D] dark:text-[#9BA9A7]">
                    Verified NCERT, Diagrams &amp; PYQs
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#011338] sm:text-3xl dark:text-[#F2F6F5]">
                    12 PM
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#586A7D] dark:text-[#9BA9A7]">
                    Sunday All-India Live Test
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#009984] sm:text-3xl dark:text-[#35D4BC]">
                    ₹{config.mentorship_rate_inr_per_hour}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#586A7D] dark:text-[#9BA9A7]">
                    1:1 Mentor / hr · Village Aid
                  </p>
                </div>
              </div>
            </div>

            {/* Right Interactive 3D Hero Visual + Phone Showcase */}
            <div className="relative lg:col-span-6">
              <div className="relative mx-auto flex min-h-[560px] max-w-[580px] items-center justify-center rounded-[32px] border border-[#DCE8E4] bg-[#F7FAF9]/90 px-4 py-8 shadow-editorial dark:border-[#2A3030] dark:bg-[#161919]/90">
                {/* Interactive Three.js WebGL Orbital Knowledge Lattice */}
                <HeroThreeScene className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden rounded-[32px]" />

                {/* Interactive 3D-tilted GYAVU Phone Showcase */}
                <PhoneShowcase />
              </div>
            </div>
          </div>
        </section>

        {/* EXAM COVERAGE & PCMB CURRICULUM SECTION */}
        <section
          id="curriculum"
          className="border-b border-[#DCE8E4] bg-[#F7FAF9] py-20 dark:border-[#262C2C] dark:bg-[#151818]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#009984] dark:text-[#4AE0C9]">
                Complete Academic Coverage
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-[#011338] sm:text-4xl dark:text-[#F2F6F5]">
                Every Class 11 &amp; 12 chapter, mapped to India&apos;s top
                science &amp; engineering exams.
              </h2>
              <p className="mt-3 text-base text-[#4C5F73] dark:text-[#A4B2B0]">
                Official NCERT PDFs, verified diagrams, formula cheat sheets,
                active-recall flashcards, and 2015–2026 Previous Year Questions
                — downloadable for offline study with built-in voice narration.
              </p>
            </div>

            {/* 8 Exam Track Pills */}
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {EXAM_TRACKS.map((track) => (
                <div
                  key={track.code}
                  className="rounded-2xl border border-[#DCE8E4] bg-white px-4 py-3.5 transition-colors hover:border-[#00B79E] dark:border-[#2A3030] dark:bg-[#191C1C] dark:hover:border-[#00B79E]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-[#011338] dark:text-[#F2F6F5]">
                      {track.code}
                    </span>
                    <CheckCircle2 className="h-4 w-4 text-[#00B79E]" />
                  </div>
                  <p className="mt-1 text-xs text-[#586A7D] dark:text-[#9BA9A7]">
                    {track.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* 4 Subject Pillar Cards */}
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {SUBJECT_PILLARS.map((subject) => (
                <article
                  key={subject.name}
                  className="flex flex-col justify-between rounded-3xl border border-[#DCE8E4] bg-white p-6 shadow-editorial dark:border-[#2A3030] dark:bg-[#191C1C]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#CBECE6] bg-[#E6F8F5] text-[#008F7B] dark:border-[#1E4B44] dark:bg-[#152D29] dark:text-[#4AE0C9]">
                        <Layers className="h-5 w-5" />
                      </span>
                      <span className="text-xs font-semibold text-[#586A7D] dark:text-[#9BA9A7]">
                        {subject.chapters}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold text-[#011338] dark:text-[#F2F6F5]">
                      {subject.name}
                    </h3>
                    <ul className="mt-4 space-y-2.5 text-sm text-[#4C5F73] dark:text-[#A4B2B0]">
                      {subject.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00B79E]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-6 flex items-center gap-3 border-t border-[#EEF4F2] pt-4 text-xs font-semibold text-[#008F7B] dark:border-[#262C2C] dark:text-[#4AE0C9]">
                    <span className="inline-flex items-center gap-1">
                      <WifiOff className="h-3.5 w-3.5" /> Offline PDF
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Volume2 className="h-3.5 w-3.5" /> Voice Agent
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* DOCUMENTARY EDITORIAL FEATURE ROWS */}
        <section
          id="features"
          className="border-b border-[#DCE8E4] bg-[#FFFFFF] py-20 dark:border-[#262C2C] dark:bg-[#111313]"
        >
          <div className="mx-auto max-w-7xl space-y-20 px-4 sm:px-6 lg:px-8">
            {/* Row 1: AI Doubt Scanner */}
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-[28px] border border-[#DCE8E4] bg-[#F7FAF9] p-3 shadow-editorial dark:border-[#2A3030] dark:bg-[#191C1C]">
                  <img
                    src="/images/doubt-scanner.jpg"
                    alt="Student scanning a physics problem with GYAVU AI Doubt Scanner"
                    className="aspect-[4/3] w-full rounded-2xl object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-6 lg:pl-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#CBECE6] bg-[#E6F8F5] px-3 py-1 text-xs font-semibold text-[#007D6B] dark:border-[#1E4B44] dark:bg-[#152D29] dark:text-[#4AE0C9]">
                  <Camera className="h-3.5 w-3.5" />
                  AI Photo &amp; Equation Solver
                </span>
                <h2 className="mt-4 font-display text-3xl font-extrabold text-[#011338] sm:text-4xl dark:text-[#F2F6F5]">
                  Point your camera at a stuck numerical. Get rigorous
                  step-by-step clarity.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#4C5F73] dark:text-[#A4B2B0]">
                  Capture handwritten equations, NCERT back-exercises, or past
                  JEE/NEET problems. GYAVU breaks down the chapter law, SI unit
                  conversions, intermediate algebra, and exam traps — and saves
                  every solved doubt to your personal revision history.
                </p>
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    { icon: Cpu, text: "Multimodal STEM reasoning" },
                    { icon: FileText, text: "NCERT chapter & law citations" },
                    { icon: Layers, text: "Converts doubts to flashcards" },
                    { icon: ShieldCheck, text: "Private per-student log" },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.text}
                        className="flex items-center gap-2.5 rounded-2xl border border-[#DCE8E4] bg-[#F7FAF9] px-4 py-3 text-sm font-medium text-[#011338] dark:border-[#2A3030] dark:bg-[#191C1C] dark:text-[#E5ECEB]"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[#00B79E]" />
                        <span>{item.text}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Row 2: Sunday All-India Personalized Live Test */}
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="order-2 lg:order-1 lg:col-span-6 lg:pr-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#CBECE6] bg-[#E6F8F5] px-3 py-1 text-xs font-semibold text-[#007D6B] dark:border-[#1E4B44] dark:bg-[#152D29] dark:text-[#4AE0C9]">
                  <Target className="h-3.5 w-3.5" />
                  Every Sunday · 12:00 PM IST
                </span>
                <h2 className="mt-4 font-display text-3xl font-extrabold text-[#011338] sm:text-4xl dark:text-[#F2F6F5]">
                  Personalized 100-mark All-India tests built from what you
                  actually studied.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#4C5F73] dark:text-[#A4B2B0]">
                  Instead of testing random untouched chapters, GYAVU inspects
                  the exact NCERT chapters and PYQs you opened Monday through
                  Saturday and builds your unique 100-mark Sunday live test.
                  Instant national rank and percentile scale smoothly for
                  10,000–50,000 concurrent students.
                </p>
                <div className="mt-6 flex flex-wrap gap-3 text-sm font-medium">
                  <span className="inline-flex items-center gap-2 rounded-xl border border-[#DCE8E4] bg-[#F7FAF9] px-4 py-2.5 dark:border-[#2A3030] dark:bg-[#191C1C]">
                    <Award className="h-4 w-4 text-[#00B79E]" />
                    Real-time All-India Rank &amp; Percentile
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-xl border border-[#DCE8E4] bg-[#F7FAF9] px-4 py-2.5 dark:border-[#2A3030] dark:bg-[#191C1C]">
                    <TrendingUp className="h-4 w-4 text-[#00B79E]" />
                    Chapter-wise diagnostic sheet
                  </span>
                </div>
              </div>
              <div className="order-1 lg:order-2 lg:col-span-6">
                <div className="overflow-hidden rounded-[28px] border border-[#DCE8E4] bg-[#F7FAF9] p-3 shadow-editorial dark:border-[#2A3030] dark:bg-[#191C1C]">
                  <img
                    src="/images/sunday-test.jpg"
                    alt="Student desk prepared for GYAVU Sunday All-India Live Test"
                    className="aspect-[4/3] w-full rounded-2xl object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Row 3: 1:1 Verified Mentorship & Village Scholarships */}
            <div
              id="mentorship"
              className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
            >
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-[28px] border border-[#DCE8E4] bg-[#F7FAF9] p-3 shadow-editorial dark:border-[#2A3030] dark:bg-[#191C1C]">
                  <img
                    src="/images/mentorship-live.jpg"
                    alt="Live 1:1 academic mentorship session on GYAVU"
                    className="aspect-[4/3] w-full rounded-2xl object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-6 lg:pl-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#CBECE6] bg-[#E6F8F5] px-3 py-1 text-xs font-semibold text-[#007D6B] dark:border-[#1E4B44] dark:bg-[#152D29] dark:text-[#4AE0C9]">
                  <Calendar className="h-3.5 w-3.5" />
                  1:1 Human Mentorship · ₹{config.mentorship_rate_inr_per_hour}
                  /hr
                </span>
                <h2 className="mt-4 font-display text-3xl font-extrabold text-[#011338] sm:text-4xl dark:text-[#F2F6F5]">
                  When a score dips below 50, real mentors step in.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#4C5F73] dark:text-[#A4B2B0]">
                  Whenever a student scores under 50/100 on a Sunday test — or
                  wants focused chapter coaching — they can book a verified 1:1
                  mentor directly inside the app via Razorpay. Booking generates
                  an instant Google Meet link and unlocks Unlimited AI
                  Flashcards.
                </p>

                <div className="mt-6 rounded-2xl border border-[#DCE8E4] bg-[#F7FAF9] p-5 dark:border-[#2A3030] dark:bg-[#191C1C]">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#00B79E]" />
                    <div>
                      <h3 className="font-display text-base font-bold text-[#011338] dark:text-[#F2F6F5]">
                        Village &amp; Rural Student Scholarship Codes
                      </h3>
                      <p className="mt-1 text-sm text-[#4C5F73] dark:text-[#A4B2B0]">
                        Dedicated discount codes reduce 1:1 mentorship fees for
                        students from rural and village districts — ensuring
                        geography never limits guidance.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-ROLE ECOSYSTEM SECTION */}
        <section
          id="ecosystem"
          className="border-b border-[#DCE8E4] bg-[#F7FAF9] py-20 dark:border-[#262C2C] dark:bg-[#151818]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#009984] dark:text-[#4AE0C9]">
                Three Private Role Workspaces
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-[#011338] sm:text-4xl dark:text-[#F2F6F5]">
                Designed around students, mentors, and families — each with
                strict data privacy.
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {ECOSYSTEM_ROLES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.role}
                    className="rounded-3xl border border-[#DCE8E4] bg-white p-7 shadow-editorial dark:border-[#2A3030] dark:bg-[#191C1C]"
                  >
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#CBECE6] bg-[#E6F8F5] text-[#008F7B] dark:border-[#1E4B44] dark:bg-[#152D29] dark:text-[#4AE0C9]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold text-[#011338] dark:text-[#F2F6F5]">
                      {item.role}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4C5F73] dark:text-[#A4B2B0]">
                      {item.summary}
                    </p>
                    <ul className="mt-5 space-y-2.5 border-t border-[#EEF4F2] pt-5 text-sm text-[#36495C] dark:border-[#262C2C] dark:text-[#B4C0BE]">
                      {item.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00B79E]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* WEEKLY 2027/2028 AUTOMATED SYLLABUS SYNC & FINAL DOWNLOAD CTA */}
        <section className="bg-[#FFFFFF] py-20 dark:bg-[#111313]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Weekly Auto-Refresh Card */}
              <div className="flex flex-col justify-between rounded-[28px] border border-[#DCE8E4] bg-[#F7FAF9] p-8 lg:col-span-5 dark:border-[#2A3030] dark:bg-[#191C1C]">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#CBECE6] bg-white px-3 py-1 text-xs font-semibold text-[#008F7B] dark:border-[#1E4B44] dark:bg-[#152D29] dark:text-[#4AE0C9]">
                    <RefreshCw className="h-3.5 w-3.5" />
                    Automated Weekly Sync
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-bold text-[#011338] dark:text-[#F2F6F5]">
                    Always aligned with 2027 &amp; 2028 exam updates.
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#4C5F73] dark:text-[#A4B2B0]">
                    Every Sunday at 02:00 UTC, GYAVU verifies official NCERT,
                    NTA JEE, NEET UG, IISER IAT, and NEST exam bulletins so
                    syllabus revisions and verified question sets reach student
                    dashboards automatically.
                  </p>
                </div>
                <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-[#008F7B] dark:text-[#4AE0C9]">
                  <Clock className="h-4 w-4" />
                  Active Exam Cycle: {config.exam_cycle}
                </div>
              </div>

              {/* Clean Final Download CTA Card (Light white/alabaster — NO dark/blue box!) */}
              <div className="flex flex-col justify-between rounded-[28px] border border-[#CBECE6] bg-[#FFFFFF] p-8 shadow-editorial lg:col-span-7 sm:p-10 dark:border-[#23453F] dark:bg-[#191C1C]">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#009984] dark:text-[#4AE0C9]">
                    Start Today on Android &amp; iOS
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-extrabold text-[#011338] sm:text-4xl dark:text-[#F2F6F5]">
                    Bring clarity to every study hour.
                  </h2>
                  <p className="mt-3 max-w-xl text-base text-[#4C5F73] dark:text-[#A4B2B0]">
                    Download the GYAVU mobile app to unlock verified NCERT
                    chapters, voice-assisted offline notes, AI doubt solving,
                    and this Sunday&apos;s All-India Live Test.
                  </p>
                </div>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href={config.app_download_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 rounded-full bg-[#00B79E] px-8 py-4 text-sm font-bold text-white shadow-editorial transition-all hover:bg-[#009984]"
                  >
                    <Download className="h-4 w-4" />
                    Download GYAVU App
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <span className="text-xs font-medium text-[#586A7D] dark:text-[#9BA9A7]">
                    {config.sunday_test_schedule}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Editorial Footer (Strictly NO Admin Panel link) */}
      <footer className="border-t border-[#DCE8E4] bg-[#F7FAF9] py-12 dark:border-[#262C2C] dark:bg-[#141717]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <span className="inline-flex items-center rounded-xl dark:bg-white dark:px-2.5 dark:py-1">
                <img
                  src="/images/gyavu-logo.png"
                  alt="GYAVU"
                  className="h-8 w-auto"
                />
              </span>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#4C5F73] dark:text-[#9BA9A7]">
                A clearer way to learn. Learn Smarter. Rise Higher. Academic
                infrastructure for Class 11–12 PCMB, JEE, NEET, IISER IAT,
                NEST, and BSc–MSc Dual students across India.
              </p>
            </div>

            <div className="md:col-span-3">
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#011338] dark:text-[#F2F6F5]">
                Platform
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-[#4C5F73] dark:text-[#9BA9A7]">
                <li>
                  <a href="#curriculum" className="hover:text-[#00B79E]">
                    NCERT &amp; PYQ Library
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-[#00B79E]">
                    AI Doubt Scanner
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-[#00B79E]">
                    Sunday All-India Tests
                  </a>
                </li>
                <li>
                  <a href="#mentorship" className="hover:text-[#00B79E]">
                    1:1 Mentorship
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#011338] dark:text-[#F2F6F5]">
                Mobile Application
              </h4>
              <p className="mt-3 text-sm text-[#4C5F73] dark:text-[#9BA9A7]">
                Available for Students, Teachers, and Parents with strict
                role-isolated privacy.
              </p>
              <a
                href={config.app_download_link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#DCE8E4] bg-white px-4 py-2 text-xs font-bold text-[#011338] transition-colors hover:border-[#00B79E] dark:border-[#2A3030] dark:bg-[#191C1C] dark:text-[#F2F6F5]"
              >
                <Download className="h-3.5 w-3.5 text-[#00B79E]" />
                Get the Latest Release
              </a>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#DCE8E4] pt-6 text-xs text-[#586A7D] sm:flex-row sm:items-center dark:border-[#262C2C] dark:text-[#8E9D9B]">
            <p>© {new Date().getFullYear()} GYAVU Academic Technologies. All rights reserved.</p>
            <p>Exam Cycle {config.exam_cycle} · Built for Clarity &amp; Academic Rigor</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
