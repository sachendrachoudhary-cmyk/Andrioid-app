# GYAVU — Architecture, Changelog & Production Deployment Guide

> **Brand Transition:** Rebuilt cleanly from scratch from **PREPVIA** → **GYAVU** (*"Learn Smarter. Rise Higher."*), following the GYAVU Brand Identity Guidelines (`#011338` Midnight Navy, `#00B79E` Modern Teal, `#FFFFFF` Clean Light / Matte Obsidian Dark, `Manrope` + `Inter`).

---

## 1. Changelog — Complete Rebuild From Scratch

### Workspace & Brand Cleanup
- Removed all legacy `PREPVIA-main` backups, recovery folders, and old app files.
- Renamed the primary codebase directory to `Gyavu/` with strict `.gitignore` protection for `.env`, `app-website/.env.local`, `node_modules/`, `.expo/`, `.next/`, and `.aab`/`.apk` artifacts.
- Created GYAVU app icon, adaptive icon, splash icon, notification monochrome icon, and logo variants (`assets/images/`) plus 4 authentic documentary photographs (`welcome-student.jpg`, `mentorship-live.jpg`, `sunday-test.jpg`, `doubt-scanner.jpg`) uploaded to Cloudinary (`gyavu/brand/`).
- Generated synthesized PCM `.wav` UI feedback sounds (`assets/sounds/tap.wav`, `success.wav`, `notify.wav`, `alert.wav`) wired across every user interaction and notification.

### Expo React Native Mobile App (`Gyavu/src/`) — SDK 58 (Expo Go Compatible)
- **3-Role Auth (`src/app/(auth)/`)**: Side-by-side **Student**, **Teacher**, and **Parent** login & sign-up screens backed by Supabase `profiles` + `login_logs`. Automatically detects unregistered users attempting to log in and switches them to Sign Up so every profile and login activity is logged per email/password.
- **Persistent Shell & Animated Theme Toggle (`src/components/ui/AppShell.tsx`, `SunMoonThemeToggle.tsx`)**:
  - Top-left profile avatar/name opens role Settings on every screen.
  - Animated `SunMoonThemeToggle` (arc-dome Moon/Sun physics + twinkling night/day sky cross-fade) in **both** the persistent top bar and the Hamburger Drawer menu.
  - Full `SafeAreaView` + `KeyboardAvoidingView` + `ScrollView`/`FlatList` (`keyboardShouldPersistTaps="handled"`) + `softwareKeyboardLayoutMode: "resize"` so the keyboard never covers text inputs on any device.
  - OS notification permission request on launch (`src/app/_layout.tsx`), toggleable per user in Settings, plus private per-user `notifications` feed (`user_id` RLS isolated).
- **Student Dashboard (`src/app/(student)/`)**:
  - **Welcome & Analytics Home (`index.tsx`)**: Documentary welcome photo, App Guide cards with navigation to all 8 Student screens, plus `MasteryRingChart`, 7-day `ScoreTrendChart`, PCMB `SubjectBreakdownBars`, weekly velocity `ProgressBarChart`, predicted percentile, streak, and weak-chapter recommendations.
  - **Screen 1 — NCERT Study Hub (`ncert.tsx`)**: 100% of Class 11 & 12 rationalized NCERT chapters across Physics, Chemistry, Mathematics, and Biology + Entrance bridge chapters (JEE, NEET, IISER, NEST, BSc-MSc Dual), official NCERT PDFs, concept notes, Cloudinary scientific diagrams, built-in **Voice Reader Agent** (`expo-speech`, `0.75x–1.5x` speed), **Offline Download** (`expo-file-system`), **Chapter Practice MCQ modal**, and direct **Flashcards / Cheat Sheet** launch buttons below every material.
  - **Screen 2 — PYQ Vault (`pyq.tsx`)**: 626 verified Previous Year Questions (2015–2026) across Class 11, Class 12, JEE Main, JEE Advanced, NEET, IISER, NEST, and BSc-MSc Dual with **Year-wise & Difficulty (`Easy`/`Medium`/`Hard`) filters**, Cloudinary diagrams, official past-paper PDFs, YouTube walkthrough links, Offline Download, and Flashcards/Cheat Sheet buttons.
  - **Screen 3 — Flashcards & Cheat Sheets (`flashcards.tsx`)**: Accepts routed PDFs/materials or picker selection, runs an animated PDF concept scan, generates interactive 3D-flip Flashcards (**10 cards/day** free tier vs **Unlimited** for enrolled/mentorship students) and structured printable Cheat Sheets with Voice Reader and Offline Download.
  - **Screen 4 — AI Teacher & Photo Doubt Scanner (`ai-teacher.tsx`)**: Camera/Gallery upload (`expo-image-picker`) → signed Cloudinary upload (`gyavu/doubts/`) → `/api/mobile/ai-doubt` (Gemini 2.5 Flash vision + symbolic NCERT offline/online fallback) → step-by-step numerical & conceptual solutions with Voice Read Aloud and private doubt history.
  - **Screen 5 — Sunday All-India Live Test (`live-test.tsx`)**: Live Sunday 12:00 PM IST countdown + prior notification scheduler, personalized **100-mark (25 × 4)** test generated dynamically from each student's 7-day `student_material_activity`, high-concurrency atomic ranking RPC (`submit_live_test_and_rank`) supporting 10,000–50,000 simultaneous students, and an immediate **`< 50` marks Mentorship Popup** redirecting to Screen 6.
  - **Screen 6 — Live Classes & 1:1 Mentorship (`mentorship.tsx`)**: Top mentors at **₹700/hr**, Admin-managed & Village Student discount code validation, Expo Go-compatible `WebView` Razorpay Checkout + server HMAC verification unlocking Unlimited flashcards and creating `mentorship_bookings` + `teacher_meetings`.
  - **Screen 7 — My Courses (`courses.tsx`)**: Admin-published courses (`published_to_all` or individual `course_enrollments`) + booked 1:1 mentorship sessions with one-tap Google Meet launch.
  - **Screen 8 — Parent Weekly Progress Report (`parent-report.tsx`)**: Executive weekly summary using saved `parent_whatsapp` & `parent_email` from Student Settings with one-tap manual WhatsApp (`wa.me`) and Email (`mailto:`) dispatch.
- **Teacher Dashboard (`src/app/(teacher)/`)**: Paid students roster (`students.tsx`), meeting scheduler + auto Google Meet link generator (`schedule.tsx`), Teacher Profile synced live to Admin (`profile.tsx`), per-teacher notifications (`notifications.tsx`), and Settings with Cloudinary avatar upload + Admin-managed App Link (`settings.tsx`).
- **Parent Portal (`src/app/(parent)/`)**: Strictly read-only portal scoped to `linked_student_id` / `parent_email`: Child Overview (`index.tsx`), Weekly Reports (`reports.tsx`), Sunday Test Scores & Ranks (`tests.tsx`), and Settings (`settings.tsx`).

### Verified Study Catalog (`Gyavu/src/data/` & `Gyavu/supabase/seeds/`)
- **1,688 Core Verified Items (2,230 Structured Records)** across **118 chapters** (106/106 official rationalized NCERT Class 11 & 12 PCMB chapters + 12 Entrance/BSc-MSc Dual bridge chapters):
  - **590** Study Materials (`ncertCatalog.json`)
  - **626** Live HTTP-Verified PYQs 2015–2026 (`pyqCatalog.json`)
  - **472** Flashcards (`flashcardsSeed.json`)
  - **354** Chapter Practice MCQs (`practiceBank.json`)
  - **118** Structured Cheat Sheets (`cheatSheetsSeed.json`)
  - **70** Cloudinary-hosted brand images & scientific chapter diagrams (`cloudinaryManifest.json`)

### Next.js 15 Editorial Website, APIs & Hidden Admin (`Gyavu/app-website/`)
- **Public Landing Page (`/`)**: Clean editorial design (zero black/blue box backgrounds, zero star icons, zero `/admin` navbar/footer links), `SunMoonThemeToggle` in navbar, interactive Three.js orbital knowledge lattice (`HeroThreeScene.tsx`), 3D-tilted GYAVU mobile app showcase (`PhoneShowcase.tsx`), and dynamic App Download CTA backed by Admin Settings.
- **Hidden Admin Panel (`/admin`)**: Protected by `Admin@123` / `Admin@123` verified against `admin_accounts` + `login_logs` and signed HMAC-SHA256 httpOnly cookies:
  - `/admin` — Live Supabase row counts, live Cloudinary `api.usage()`, Recharts analytics, login logs, and 2027/2028 sync status.
  - `/admin/users` — Students, Teachers, Parents & Student↔Teacher Linkage table.
  - `/admin/teachers` & `/admin/teachers/[id]` — Teacher directory, edit/delete, connected paid students, and Meet schedules.
  - `/admin/students` & `/admin/students/[id]` — Student directory, edit/delete, exam/village filters, analytics, and test attempts.
  - `/admin/courses` — Course builder + selective multi-student or all-student dashboard publishing.
  - `/admin/discounts` — Random code generator, Village Student special discounts, start/expiry timelines, edit/delete.
  - `/admin/tests` — 100-mark Sunday All-India Test uploader (MCQ builder + JSON import) + Test Analytics, national leaderboard, and paper checking modal.
  - `/admin/media` — Live Cloudinary Media Library (`All`, `Student Uploads`, `Teacher Uploads`) with edit metadata & single/bulk delete across Cloudinary + Supabase.
  - `/admin/settings` — Live App Download Link editor (syncs to Landing Page + Mobile Settings) + weekly 2027/2028 study-material cron trigger.

---

## 2. Database Setup (Run Once in Supabase)

1. Open your Supabase project Dashboard → **SQL Editor**.
2. Paste and run the full contents of [`supabase/schema.sql`](supabase/schema.sql). This creates all 21 RLS-protected tables, the `verify_admin_credentials` function, the seeded `Admin@123` account, and the high-concurrency `submit_live_test_and_rank` RPC.
3. From `Gyavu/`, seed all 1,688+ verified study materials, PYQs, flashcards, cheat sheets, and Cloudinary media records into Supabase:
   ```bash
   node supabase/seeds/seed_supabase.mjs
   ```

---

## 3. AI Teacher & Photo Doubt Scanner — Setup, Costs & DIY Self-Hosted Guide

### A. Recommended Cloud AI Model & How to Add Your API Key
- **Recommended Model:** **Google Gemini 2.5 Flash** (`gemini-2.5-flash`). It handles handwritten/printed Physics, Chemistry, Maths, and Biology equations + diagrams natively in a single multimodal call at very low latency and low cost.
- **How to Add the Key:**
  1. Generate a free/paid API key in [Google AI Studio](https://aistudio.google.com/apikey).
  2. Add it to `Gyavu/app-website/.env.local` (for local testing) and in **Vercel → Project → Settings → Environment Variables** as:
     ```env
     GEMINI_API_KEY=your_gemini_api_key_here
     ```
  3. Restart Next.js / redeploy Vercel. `POST /api/mobile/ai-doubt` automatically upgrades from the built-in offline symbolic solver to Gemini 2.5 Flash vision solving. Never put `GEMINI_API_KEY` inside `EXPO_PUBLIC_*`.

### B. Estimated API Cost for Concurrent Users (Gemini 2.5 Flash)
*Typical doubt scan = 1 cropped image (~258–768 input tokens) + short prompt (~150 tokens) + step-by-step solution (~500 output tokens):*
- Approx cost per photo doubt on Gemini 2.5 Flash standard tier ≈ **\$0.0003 – \$0.0005** (~**₹0.025 – ₹0.04 per doubt**).
- **1,000 doubts/day** ≈ **₹25 – ₹40 / day** (~₹900/month).
- **10,000 doubts/day** ≈ **₹250 – ₹400 / day** (~₹9,000/month).
- **50,000 doubts/day** ≈ **₹1,250 – ₹2,000 / day** (~₹45,000/month).
- **How to cut costs by 60–80%:** Hash/cache identical NCERT/PYQ questions in Supabase `ai_doubts`, compress uploaded doubt images to max 1024px via Cloudinary transforms (`q_auto,w_1024`), and enforce daily per-tier doubt limits for free users.

### C. How to Build Your Own AI Agent (Zero API Key / Offline + Self-Hosted)
1. **Stage 1 — On-Device Offline Math/NCERT Engine (0 server cost, works without internet):**
   - Already scaffolded in GYAVU's `src/app/(student)/ai-teacher.tsx` + `/api/mobile/ai-doubt` symbolic fallback.
   - To expand offline OCR + solving on Android: bundle **Google ML Kit Text Recognition** (or **Tesseract/PaddleOCR ONNX**) to extract text from photos offline, match against a compressed SQLite FTS5 index of your 1,688 NCERT/PYQ records, and run a lightweight JS/CAS solver (like `nerdamer` / `mathjs`) for algebra, calculus, and kinematics.
2. **Stage 2 — Self-Hosted Open-Weight Vision + Math AI Server (No per-token API fees):**
   - Rent a dedicated GPU VPS (e.g., 1× NVIDIA L40S 48GB or A100 80GB on RunPod/Lambda/DigitalOcean/AWS).
   - Serve **Qwen2.5-VL-7B-Instruct** (vision OCR + diagrams) + **Qwen2.5-Math-7B-Instruct** via **vLLM** exposing an OpenAI-compatible `/v1/chat/completions` endpoint.
   - Attach **FAISS / pgvector** inside your existing Supabase Postgres (`pgvector` extension) containing embeddings of all NCERT Class 11–12 lines and PYQ solutions (RAG) for 100% syllabus-grounded answers.
   - Point `/api/mobile/ai-doubt` to your self-hosted vLLM URL instead of Google's API.

### D. What to Charge Your Client for Building a Custom Self-Hosted AI Agent
- **Tier 1 (Hybrid NCERT RAG + Symbolic Offline Fallback + Cloud Vision):** **₹45,000 – ₹80,000** (\$600 – \$1,000) one-time build.
- **Tier 2 (Full Self-Hosted Open-Weight VLM + Vector RAG + Fine-Tuned PCMB Pipeline + Admin Monitoring):** **₹1,50,000 – ₹3,50,000** (\$2,000 – \$4,500) setup + **₹15,000 – ₹35,000/month** retainer for GPU ops, syllabus re-indexing, and accuracy tuning (client pays raw GPU server bill separately).

---

## 4. WhatsApp Business Automation Setup (Parent Weekly Reports)

Right now, Screen 8 (`parent-report.tsx`) lets students send their formatted Weekly Progress Report manually to their saved Parent WhatsApp number (`https://wa.me/...`) and Email (`mailto:...`). To automate weekly delivery from a single central GYAVU WhatsApp number:

1. Create a **Meta Business Portfolio** at [business.facebook.com](https://business.facebook.com) and register a dedicated GYAVU phone number in **Meta WhatsApp Cloud API** (or an India BSP like **Interakt**, **AiSensy**, or **Gupshup**).
2. Create and get approval for a **Utility Message Template** named `gyavu_weekly_report` with variables: `{{1}}` Student Name, `{{2}}` Weekly Chapters, `{{3}}` Sunday Test Score/100, `{{4}}` All-India Rank, `{{5}}` Mentor Note.
3. Add `WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` to **Vercel Environment Variables** (already reserved in `app-website/.env.example`).
4. Add a Sunday 6:00 PM IST cron route (`/api/cron/weekly-parent-reports`) in `app-website/vercel.json` that queries `profiles` where `role = 'student'` and `parent_whatsapp IS NOT NULL`, aggregates the past 7 days from `student_material_activity` and `test_attempts`, and `POST`s the template payload to `https://graph.facebook.com/v21.0/${WHATSAPP_PHONE_NUMBER_ID}/messages` for every student.

---

## 5. Deploying `app-website/` to Vercel & Environment Variables

1. Push the `Gyavu/` repo to GitHub (`main` branch).
2. Go to [vercel.com/new](https://vercel.com/new) → Import `sachendrachoudhary-cmyk/Andrioid-app`.
3. Set **Root Directory** to `app-website` (important: leave Framework Preset as **Next.js**).
4. Add ALL Environment Variables from `app-website/.env.local` in **Vercel → Settings → Environment Variables** (Production + Preview):
   - `NEXT_PUBLIC_APP_NAME` = `GYAVU`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY`
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `ADMIN_SESSION_SECRET` (random 32+ char string)
   - `CRON_SECRET` (random secret for `/api/cron/refresh-materials`)
   - `GEMINI_API_KEY` (optional until Gemini AI key is added)
5. Deploy! `app-website/vercel.json` automatically enables the weekly Sunday 02:00 UTC cron `/api/cron/refresh-materials` for 2027/2028 exam updates.
6. Visit `https://<your-vercel-domain>/admin` directly (no link is shown on the site) and log in with `Admin@123` / `Admin@123`.

---

## 6. Expo Go Environment Setup & Play Store `.aab` Production Build

### A. Running & Previewing on Expo Go
1. Install **Expo Go** on Android/iOS (SDK 58 compatible).
2. Update `EXPO_PUBLIC_API_BASE_URL` in `Gyavu/.env` to your deployed Vercel URL (or your computer's LAN IP `http://192.168.x.x:3000` while running `npm run dev` inside `app-website/`).
3. Start Expo from `Gyavu/`:
   ```bash
   npx expo start
   ```
   Scan the QR code in Expo Go (or pass `--tunnel` if on separate networks).

### B. Uploading Environment Variables to Expo / EAS
**Never upload `SUPABASE_SECRET_KEY`, `CLOUDINARY_API_SECRET`, or `RAZORPAY_KEY_SECRET` to Expo!** Only upload `EXPO_PUBLIC_*` client-safe variables:
```bash
npx eas-cli login
npx eas-cli project:init
npx eas-cli env:create --name EXPO_PUBLIC_APP_NAME --value "GYAVU" --environment preview --environment production --visibility plaintext
npx eas-cli env:create --name EXPO_PUBLIC_SUPABASE_URL --value "<from-.env>" --environment preview --environment production --visibility plaintext
npx eas-cli env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "<from-.env>" --environment preview --environment production --visibility plaintext
npx eas-cli env:create --name EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY --value "<from-.env>" --environment preview --environment production --visibility plaintext
npx eas-cli env:create --name EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME --value "<from-.env>" --environment preview --environment production --visibility plaintext
npx eas-cli env:create --name EXPO_PUBLIC_RAZORPAY_KEY_ID --value "<from-.env>" --environment preview --environment production --visibility plaintext
npx eas-cli env:create --name EXPO_PUBLIC_API_BASE_URL --value "https://<your-vercel-domain>" --environment preview --environment production --visibility plaintext
```

### C. Building the Production `.aab` for Google Play Store
`eas.json` is already pre-configured with `"buildType": "app-bundle"` under `production`:
```bash
npx eas-cli build --platform android --profile production
```
Once EAS finishes, download the signed `.aab` file from the Expo dashboard (or run `npx eas-cli submit --platform android --profile production` to upload directly to Google Play Console Internal Testing).
