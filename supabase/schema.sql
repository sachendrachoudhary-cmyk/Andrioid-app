-- ============================================================================
-- GYAVU — Complete Idempotent PostgreSQL Schema, RLS Policies & Scalable RPCs
-- Target: Supabase (PostgreSQL 15+)
-- Academic Cycle: 2027-2028 (Class 11 & 12 PCMB, JEE, NEET, IISER, NEST, Dual)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA extensions;

-- ----------------------------------------------------------------------------
-- Shared Utility Triggers
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES (Students, Teachers, Parents)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  full_name text NOT NULL DEFAULT '',
  role text NOT NULL CHECK (role IN ('student', 'teacher', 'parent')),
  avatar_url text,
  phone text,
  parent_whatsapp text,
  parent_email text,
  linked_student_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_exam text DEFAULT 'JEE Main',
  class_level text DEFAULT '12',
  is_village_student boolean NOT NULL DEFAULT false,
  notifications_enabled boolean NOT NULL DEFAULT true,
  plan_tier text NOT NULL DEFAULT 'free' CHECK (plan_tier IN ('free', 'pro', 'mentorship')),
  bio text DEFAULT '',
  subjects text[] NOT NULL DEFAULT '{}',
  hourly_rate numeric(10, 2) NOT NULL DEFAULT 700,
  experience_years int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles (role);
CREATE INDEX IF NOT EXISTS idx_profiles_email_lower ON public.profiles (lower(email));
CREATE INDEX IF NOT EXISTS idx_profiles_linked_student ON public.profiles (linked_student_id);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Helper functions (SECURITY DEFINER to avoid recursive RLS lookups on profiles)
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_linked_student_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT linked_student_id FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$;

-- ----------------------------------------------------------------------------
-- 2. LOGIN LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.login_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'student',
  action text NOT NULL CHECK (action IN ('signup', 'login', 'failed_login', 'admin_login')),
  device_info jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_login_logs_created_at ON public.login_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_login_logs_user_id ON public.login_logs (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_login_logs_email ON public.login_logs (lower(email), created_at DESC);

-- ----------------------------------------------------------------------------
-- 3. ADMIN ACCOUNTS (Hidden Web Admin Panel)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'super_admin',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Seed Admin@123 / Admin@123 with SHA-256 digest (verifiable in SQL RPC or Node crypto)
INSERT INTO public.admin_accounts (email, password_hash, role)
VALUES (
  'Admin@123',
  encode(extensions.digest(convert_to('Admin@123', 'UTF8'), 'sha256'), 'hex'),
  'super_admin'
)
ON CONFLICT (email) DO NOTHING;

CREATE OR REPLACE FUNCTION public.verify_admin_credentials(p_email text, p_password text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, extensions
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_accounts
    WHERE email = p_email
      AND (
        password_hash = encode(extensions.digest(convert_to(p_password, 'UTF8'), 'sha256'), 'hex')
        OR password_hash = extensions.crypt(p_password, password_hash)
      )
  );
$$;

-- ----------------------------------------------------------------------------
-- 4. STUDY MATERIALS (NCERT PDFs, Concept Notes, Diagrams, Cheat Sheets, Practice)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.study_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE,
  subject text NOT NULL CHECK (subject IN ('Physics', 'Chemistry', 'Mathematics', 'Biology')),
  class_level text NOT NULL CHECK (class_level IN ('11', '12', 'Entrance')),
  exam_tags text[] NOT NULL DEFAULT '{}',
  chapter_number int NOT NULL DEFAULT 1,
  chapter_name text NOT NULL,
  resource_type text NOT NULL CHECK (resource_type IN ('ncert_pdf', 'concept_notes', 'diagram', 'cheat_sheet', 'practice_set')),
  title text NOT NULL,
  summary text NOT NULL DEFAULT '',
  content_markdown text NOT NULL DEFAULT '',
  pdf_url text,
  image_url text,
  cloudinary_public_id text,
  exam_year int NOT NULL DEFAULT 2027,
  is_verified boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_study_materials_filter
  ON public.study_materials (subject, class_level, resource_type, chapter_number);
CREATE INDEX IF NOT EXISTS idx_study_materials_exam_tags
  ON public.study_materials USING GIN (exam_tags);
CREATE INDEX IF NOT EXISTS idx_study_materials_chapter
  ON public.study_materials (subject, chapter_name);

DROP TRIGGER IF EXISTS trg_study_materials_updated_at ON public.study_materials;
CREATE TRIGGER trg_study_materials_updated_at
  BEFORE UPDATE ON public.study_materials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. PYQs (Previous Year Questions: Class 11, 12, JEE, NEET, IISER, NEST, Dual)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pyqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE,
  subject text NOT NULL CHECK (subject IN ('Physics', 'Chemistry', 'Mathematics', 'Biology')),
  class_level text NOT NULL CHECK (class_level IN ('11', '12', 'Entrance')),
  exam_name text NOT NULL CHECK (exam_name IN (
    'Class 11', 'Class 12', 'JEE Main', 'JEE Advanced', 'NEET', 'IISER', 'NEST', 'BSc-MSc Dual'
  )),
  exam_year int NOT NULL CHECK (exam_year BETWEEN 2005 AND 2035),
  difficulty text NOT NULL DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  chapter_name text NOT NULL,
  question_text text NOT NULL,
  solution_text text NOT NULL DEFAULT '',
  pdf_url text,
  image_url text,
  video_url text,
  cloudinary_public_id text,
  is_verified boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pyqs_exam_subject_year
  ON public.pyqs (exam_name, subject, exam_year DESC);
CREATE INDEX IF NOT EXISTS idx_pyqs_subject_difficulty
  ON public.pyqs (subject, difficulty, exam_year DESC);
CREATE INDEX IF NOT EXISTS idx_pyqs_chapter
  ON public.pyqs (subject, chapter_name);

-- ----------------------------------------------------------------------------
-- 6. STUDENT MATERIAL ACTIVITY (Drives Personalized Sunday All-India Tests)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.student_material_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  material_id uuid REFERENCES public.study_materials(id) ON DELETE SET NULL,
  subject text NOT NULL,
  chapter_name text NOT NULL,
  opened_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_student_activity_recent
  ON public.student_material_activity (student_id, opened_at DESC);
CREATE INDEX IF NOT EXISTS idx_student_activity_subject
  ON public.student_material_activity (student_id, subject);

-- ----------------------------------------------------------------------------
-- 7 & 8. FLASHCARDS & DAILY FLASHCARD USAGE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.flashcards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  material_id uuid REFERENCES public.study_materials(id) ON DELETE SET NULL,
  subject text NOT NULL,
  chapter_name text NOT NULL,
  front_text text NOT NULL,
  back_text text NOT NULL,
  diagram_url text,
  mastery_level int NOT NULL DEFAULT 0 CHECK (mastery_level BETWEEN 0 AND 5),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_flashcards_student_subject
  ON public.flashcards (student_id, subject, chapter_name);

CREATE TABLE IF NOT EXISTS public.daily_flashcard_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  usage_date date NOT NULL DEFAULT CURRENT_DATE,
  cards_studied int NOT NULL DEFAULT 0 CHECK (cards_studied >= 0),
  UNIQUE (student_id, usage_date)
);

CREATE INDEX IF NOT EXISTS idx_daily_flashcard_usage_lookup
  ON public.daily_flashcard_usage (student_id, usage_date DESC);

-- ----------------------------------------------------------------------------
-- 9. CHEAT SHEETS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cheat_sheets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  material_id uuid REFERENCES public.study_materials(id) ON DELETE SET NULL,
  title text NOT NULL,
  subject text NOT NULL,
  chapter_name text NOT NULL,
  formulas jsonb NOT NULL DEFAULT '[]'::jsonb,
  key_points jsonb NOT NULL DEFAULT '[]'::jsonb,
  pdf_or_image_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cheat_sheets_student_subject
  ON public.cheat_sheets (student_id, subject, chapter_name);

-- ----------------------------------------------------------------------------
-- 10. AI DOUBTS (Photo + Text Multimodal Doubt Solver)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ai_doubts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subject text NOT NULL DEFAULT 'Physics',
  question_text text NOT NULL,
  image_url text,
  cloudinary_public_id text,
  ai_solution text NOT NULL DEFAULT '',
  provider text NOT NULL DEFAULT 'gemini-2.5-flash',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_doubts_student
  ON public.ai_doubts (student_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 11 & 12. LIVE TESTS & HIGH-CONCURRENCY TEST ATTEMPTS (10k–50k Users)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.live_tests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  scheduled_at timestamptz NOT NULL,
  duration_minutes int NOT NULL DEFAULT 60 CHECK (duration_minutes > 0),
  total_marks numeric(6, 2) NOT NULL DEFAULT 100,
  questions jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_by_admin boolean NOT NULL DEFAULT true,
  is_weekly_sunday boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_live_tests_scheduled
  ON public.live_tests (scheduled_at DESC);

CREATE TABLE IF NOT EXISTS public.test_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id uuid NOT NULL REFERENCES public.live_tests(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  personalized_chapters text[] NOT NULL DEFAULT '{}',
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  score numeric(6, 2) NOT NULL DEFAULT 0,
  max_score numeric(6, 2) NOT NULL DEFAULT 100,
  national_rank int,
  percentile numeric(5, 2),
  teacher_feedback text DEFAULT '',
  checked_by_admin boolean NOT NULL DEFAULT false,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (test_id, student_id)
);

-- Covering index enables lock-free O(log N) Index-Only Scan ranking at 50k+ concurrency
CREATE INDEX IF NOT EXISTS idx_test_attempts_rank_covering
  ON public.test_attempts (test_id, score DESC, submitted_at ASC)
  INCLUDE (student_id);

CREATE INDEX IF NOT EXISTS idx_test_attempts_student_history
  ON public.test_attempts (student_id, submitted_at DESC);

-- Atomic, zero-table-lock RPC for 10,000–50,000 concurrent Sunday 12 PM test submissions
CREATE OR REPLACE FUNCTION public.submit_live_test_and_rank(
  p_test_id uuid,
  p_student_id uuid,
  p_personalized_chapters text[],
  p_answers jsonb,
  p_score numeric,
  p_max_score numeric DEFAULT 100
)
RETURNS TABLE (
  attempt_id uuid,
  score numeric,
  max_score numeric,
  national_rank int,
  total_participants int,
  percentile numeric,
  recommend_mentorship boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attempt_id uuid;
  v_submitted_at timestamptz := now();
  v_better_count int;
  v_total_count int;
  v_rank int;
  v_percentile numeric(5, 2);
BEGIN
  INSERT INTO public.test_attempts (
    test_id,
    student_id,
    personalized_chapters,
    answers,
    score,
    max_score,
    submitted_at
  )
  VALUES (
    p_test_id,
    p_student_id,
    COALESCE(p_personalized_chapters, '{}'),
    COALESCE(p_answers, '{}'::jsonb),
    p_score,
    COALESCE(p_max_score, 100),
    v_submitted_at
  )
  ON CONFLICT (test_id, student_id)
  DO UPDATE SET
    personalized_chapters = EXCLUDED.personalized_chapters,
    answers = EXCLUDED.answers,
    score = EXCLUDED.score,
    max_score = EXCLUDED.max_score,
    submitted_at = EXCLUDED.submitted_at
  RETURNING id, test_attempts.submitted_at
  INTO v_attempt_id, v_submitted_at;

  -- Index-only scan using idx_test_attempts_rank_covering (zero table lock)
  SELECT count(*)::int INTO v_better_count
  FROM public.test_attempts ta
  WHERE ta.test_id = p_test_id
    AND (
      ta.score > p_score
      OR (ta.score = p_score AND ta.submitted_at < v_submitted_at)
    );

  SELECT GREATEST(count(*)::int, 1) INTO v_total_count
  FROM public.test_attempts ta
  WHERE ta.test_id = p_test_id;

  v_rank := v_better_count + 1;
  v_percentile := ROUND(
    CASE
      WHEN v_total_count <= 1 THEN 100.00
      ELSE ((v_total_count - v_rank)::numeric / (v_total_count - 1)::numeric) * 100.0
    END,
    2
  );

  UPDATE public.test_attempts
  SET national_rank = v_rank,
      percentile = v_percentile
  WHERE id = v_attempt_id;

  RETURN QUERY
  SELECT
    v_attempt_id,
    p_score,
    COALESCE(p_max_score, 100),
    v_rank,
    v_total_count,
    v_percentile,
    (p_score < 50);
END;
$$;

-- Batch rank finalizer for Admin Panel post-exam reconciliation
CREATE OR REPLACE FUNCTION public.recompute_test_ranks(p_test_id uuid)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated int;
BEGIN
  WITH ranked AS (
    SELECT
      id,
      RANK() OVER (ORDER BY score DESC, submitted_at ASC)::int AS rnk,
      COUNT(*) OVER ()::int AS total_cnt
    FROM public.test_attempts
    WHERE test_id = p_test_id
  )
  UPDATE public.test_attempts ta
  SET
    national_rank = r.rnk,
    percentile = ROUND(
      CASE
        WHEN r.total_cnt <= 1 THEN 100.00
        ELSE ((r.total_cnt - r.rnk)::numeric / (r.total_cnt - 1)::numeric) * 100.0
      END,
      2
    )
  FROM ranked r
  WHERE ta.id = r.id;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated;
END;
$$;

-- ----------------------------------------------------------------------------
-- 13 & 14. MENTORSHIP BOOKINGS & TEACHER MEETINGS (Razorpay ₹700/hr)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.mentorship_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  hours int NOT NULL DEFAULT 1 CHECK (hours > 0),
  rate_per_hour numeric(10, 2) NOT NULL DEFAULT 700,
  discount_code text,
  final_amount numeric(10, 2) NOT NULL CHECK (final_amount >= 0),
  razorpay_order_id text,
  razorpay_payment_id text,
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  scheduled_at timestamptz,
  meet_link text,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('pending', 'scheduled', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mentorship_student ON public.mentorship_bookings (student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mentorship_teacher ON public.mentorship_bookings (teacher_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mentorship_order ON public.mentorship_bookings (razorpay_order_id);

CREATE TABLE IF NOT EXISTS public.teacher_meetings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  booking_id uuid REFERENCES public.mentorship_bookings(id) ON DELETE SET NULL,
  title text NOT NULL,
  scheduled_at timestamptz NOT NULL,
  meet_link text,
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_teacher_meetings_teacher ON public.teacher_meetings (teacher_id, scheduled_at ASC);
CREATE INDEX IF NOT EXISTS idx_teacher_meetings_student ON public.teacher_meetings (student_id, scheduled_at ASC);

-- ----------------------------------------------------------------------------
-- 15 & 16. COURSES & COURSE ENROLLMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  subject text NOT NULL,
  exam_target text NOT NULL DEFAULT 'JEE Main',
  price numeric(10, 2) NOT NULL DEFAULT 0,
  thumbnail_url text,
  syllabus jsonb NOT NULL DEFAULT '[]'::jsonb,
  published_to_all boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.course_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assigned_by_admin boolean NOT NULL DEFAULT false,
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (course_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_course_enrollments_student ON public.course_enrollments (student_id, enrolled_at DESC);

-- ----------------------------------------------------------------------------
-- 17. DISCOUNTS (Including Village Student Specials)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.discounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  discount_percent numeric(5, 2) NOT NULL DEFAULT 0 CHECK (discount_percent BETWEEN 0 AND 100),
  flat_amount numeric(10, 2) NOT NULL DEFAULT 0 CHECK (flat_amount >= 0),
  is_village_special boolean NOT NULL DEFAULT false,
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz,
  max_uses int NOT NULL DEFAULT 500 CHECK (max_uses > 0),
  current_uses int NOT NULL DEFAULT 0 CHECK (current_uses >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.discounts (code, discount_percent, flat_amount, is_village_special, valid_until, max_uses, is_active)
VALUES
  ('VILLAGE50', 50, 0, true, now() + interval '365 days', 5000, true),
  ('GYAVU20', 20, 0, false, now() + interval '180 days', 2000, true),
  ('MERIT150', 0, 150, false, now() + interval '180 days', 1000, true)
ON CONFLICT (code) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 18. NOTIFICATIONS (Strict Per-User Isolation)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  category text NOT NULL DEFAULT 'general',
  read boolean NOT NULL DEFAULT false,
  sound_key text NOT NULL DEFAULT 'notify',
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
  ON public.notifications (user_id, read, created_at DESC);

-- ----------------------------------------------------------------------------
-- 19. MEDIA ASSETS (Cloudinary Cross-Reference Registry)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  uploader_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  uploader_role text NOT NULL DEFAULT 'student',
  uploader_email text,
  cloudinary_public_id text NOT NULL UNIQUE,
  secure_url text NOT NULL,
  resource_type text NOT NULL DEFAULT 'image',
  folder text NOT NULL DEFAULT 'gyavu/uploads',
  context_tag text DEFAULT '',
  bytes bigint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_media_assets_uploader ON public.media_assets (uploader_role, uploader_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_assets_folder ON public.media_assets (folder);

-- ----------------------------------------------------------------------------
-- 20. APP SETTINGS (Dynamic Download Link, 2027-2028 Cycle, WhatsApp Status)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_app_settings_updated_at ON public.app_settings;
CREATE TRIGGER trg_app_settings_updated_at
  BEFORE UPDATE ON public.app_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.app_settings (key, value)
VALUES
  (
    'app_download_link',
    jsonb_build_object(
      'url', 'https://play.google.com/store/apps/details?id=com.gyavu.app',
      'apkUrl', 'https://gyavu.edu.in/downloads/gyavu-latest.apk',
      'version', '1.0.0',
      'releaseNotes', 'GYAVU 2027-2028 Academic Release'
    )
  ),
  (
    'current_exam_cycle',
    jsonb_build_object(
      'cycle', '2027-2028',
      'exams', jsonb_build_array('Class 11', 'Class 12', 'JEE Main', 'JEE Advanced', 'NEET', 'IISER', 'NEST', 'BSc-MSc Dual'),
      'sundayTestTime', '12:00 IST'
    )
  ),
  (
    'whatsapp_automation_status',
    jsonb_build_object(
      'enabled', true,
      'weeklyParentDigest', true,
      'sundayTestAlert', true,
      'channel', 'whatsapp_deep_link'
    )
  )
ON CONFLICT (key) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 21. WEEKLY SYNC LOGS (2027-2028 Automated Syllabus & Material Refresh)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.weekly_sync_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_cycle text NOT NULL DEFAULT '2027-2028',
  items_added int NOT NULL DEFAULT 0,
  items_verified int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'success',
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  ran_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_weekly_sync_logs_ran_at ON public.weekly_sync_logs (ran_at DESC);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) — STRICT ROLE & TENANT ISOLATION ON EVERY TABLE
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.login_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pyqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_material_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_flashcard_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cheat_sheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_doubts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_sync_logs ENABLE ROW LEVEL SECURITY;

-- ---- PROFILES ----
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR id = public.current_linked_student_id()
    OR (role = 'teacher' AND is_active = true)
    OR EXISTS (
      SELECT 1 FROM public.mentorship_bookings mb
      WHERE mb.teacher_id = auth.uid() AND mb.student_id = profiles.id
    )
  );

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ---- LOGIN LOGS ----
DROP POLICY IF EXISTS "login_logs_select_own" ON public.login_logs;
CREATE POLICY "login_logs_select_own" ON public.login_logs
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "login_logs_insert_self" ON public.login_logs;
CREATE POLICY "login_logs_insert_self" ON public.login_logs
  FOR INSERT TO anon, authenticated
  WITH CHECK (user_id IS NULL OR user_id = auth.uid());

-- ---- ADMIN ACCOUNTS ----
-- No anon/authenticated policies: exclusively accessible via service_role & verify_admin_credentials()

-- ---- STUDY MATERIALS ----
DROP POLICY IF EXISTS "study_materials_select_verified" ON public.study_materials;
CREATE POLICY "study_materials_select_verified" ON public.study_materials
  FOR SELECT TO anon, authenticated
  USING (is_verified = true);

DROP POLICY IF EXISTS "study_materials_teacher_insert" ON public.study_materials;
CREATE POLICY "study_materials_teacher_insert" ON public.study_materials
  FOR INSERT TO authenticated
  WITH CHECK (public.current_user_role() = 'teacher');

-- ---- PYQS ----
DROP POLICY IF EXISTS "pyqs_select_verified" ON public.pyqs;
CREATE POLICY "pyqs_select_verified" ON public.pyqs
  FOR SELECT TO anon, authenticated
  USING (is_verified = true);

-- ---- STUDENT MATERIAL ACTIVITY ----
DROP POLICY IF EXISTS "student_activity_select_own_or_parent" ON public.student_material_activity;
CREATE POLICY "student_activity_select_own_or_parent" ON public.student_material_activity
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR student_id = public.current_linked_student_id()
    OR EXISTS (
      SELECT 1 FROM public.mentorship_bookings mb
      WHERE mb.teacher_id = auth.uid() AND mb.student_id = student_material_activity.student_id
    )
  );

DROP POLICY IF EXISTS "student_activity_insert_own" ON public.student_material_activity;
CREATE POLICY "student_activity_insert_own" ON public.student_material_activity
  FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid());

-- ---- FLASHCARDS ----
DROP POLICY IF EXISTS "flashcards_select_own_or_curated" ON public.flashcards;
CREATE POLICY "flashcards_select_own_or_curated" ON public.flashcards
  FOR SELECT TO authenticated
  USING (student_id IS NULL OR student_id = auth.uid());

DROP POLICY IF EXISTS "flashcards_modify_own" ON public.flashcards;
CREATE POLICY "flashcards_modify_own" ON public.flashcards
  FOR ALL TO authenticated
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

-- ---- DAILY FLASHCARD USAGE ----
DROP POLICY IF EXISTS "daily_flashcard_usage_own" ON public.daily_flashcard_usage;
CREATE POLICY "daily_flashcard_usage_own" ON public.daily_flashcard_usage
  FOR ALL TO authenticated
  USING (student_id = auth.uid() OR student_id = public.current_linked_student_id())
  WITH CHECK (student_id = auth.uid());

-- ---- CHEAT SHEETS ----
DROP POLICY IF EXISTS "cheat_sheets_select_own_or_curated" ON public.cheat_sheets;
CREATE POLICY "cheat_sheets_select_own_or_curated" ON public.cheat_sheets
  FOR SELECT TO authenticated
  USING (student_id IS NULL OR student_id = auth.uid());

DROP POLICY IF EXISTS "cheat_sheets_modify_own" ON public.cheat_sheets;
CREATE POLICY "cheat_sheets_modify_own" ON public.cheat_sheets
  FOR ALL TO authenticated
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

-- ---- AI DOUBTS ----
DROP POLICY IF EXISTS "ai_doubts_select_own_or_parent" ON public.ai_doubts;
CREATE POLICY "ai_doubts_select_own_or_parent" ON public.ai_doubts
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR student_id = public.current_linked_student_id()
  );

DROP POLICY IF EXISTS "ai_doubts_insert_own" ON public.ai_doubts;
CREATE POLICY "ai_doubts_insert_own" ON public.ai_doubts
  FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid());

-- ---- LIVE TESTS ----
DROP POLICY IF EXISTS "live_tests_select_auth" ON public.live_tests;
CREATE POLICY "live_tests_select_auth" ON public.live_tests
  FOR SELECT TO authenticated
  USING (true);

-- ---- TEST ATTEMPTS ----
DROP POLICY IF EXISTS "test_attempts_select_scoped" ON public.test_attempts;
CREATE POLICY "test_attempts_select_scoped" ON public.test_attempts
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR student_id = public.current_linked_student_id()
    OR EXISTS (
      SELECT 1 FROM public.mentorship_bookings mb
      WHERE mb.teacher_id = auth.uid() AND mb.student_id = test_attempts.student_id
    )
  );

DROP POLICY IF EXISTS "test_attempts_insert_own" ON public.test_attempts;
CREATE POLICY "test_attempts_insert_own" ON public.test_attempts
  FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "test_attempts_update_own" ON public.test_attempts;
CREATE POLICY "test_attempts_update_own" ON public.test_attempts
  FOR UPDATE TO authenticated
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

-- ---- MENTORSHIP BOOKINGS ----
DROP POLICY IF EXISTS "mentorship_select_participants" ON public.mentorship_bookings;
CREATE POLICY "mentorship_select_participants" ON public.mentorship_bookings
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR teacher_id = auth.uid()
    OR student_id = public.current_linked_student_id()
  );

DROP POLICY IF EXISTS "mentorship_insert_student" ON public.mentorship_bookings;
CREATE POLICY "mentorship_insert_student" ON public.mentorship_bookings
  FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "mentorship_update_participants" ON public.mentorship_bookings;
CREATE POLICY "mentorship_update_participants" ON public.mentorship_bookings
  FOR UPDATE TO authenticated
  USING (student_id = auth.uid() OR teacher_id = auth.uid())
  WITH CHECK (student_id = auth.uid() OR teacher_id = auth.uid());

-- ---- TEACHER MEETINGS ----
DROP POLICY IF EXISTS "teacher_meetings_select_participants" ON public.teacher_meetings;
CREATE POLICY "teacher_meetings_select_participants" ON public.teacher_meetings
  FOR SELECT TO authenticated
  USING (
    teacher_id = auth.uid()
    OR student_id = auth.uid()
    OR student_id = public.current_linked_student_id()
  );

DROP POLICY IF EXISTS "teacher_meetings_manage_teacher" ON public.teacher_meetings;
CREATE POLICY "teacher_meetings_manage_teacher" ON public.teacher_meetings
  FOR ALL TO authenticated
  USING (teacher_id = auth.uid())
  WITH CHECK (teacher_id = auth.uid());

-- ---- COURSES & ENROLLMENTS ----
DROP POLICY IF EXISTS "courses_select_published_or_enrolled" ON public.courses;
CREATE POLICY "courses_select_published_or_enrolled" ON public.courses
  FOR SELECT TO authenticated
  USING (
    published_to_all = true
    OR EXISTS (
      SELECT 1 FROM public.course_enrollments ce
      WHERE ce.course_id = courses.id
        AND (ce.student_id = auth.uid() OR ce.student_id = public.current_linked_student_id())
    )
  );

DROP POLICY IF EXISTS "course_enrollments_select_scoped" ON public.course_enrollments;
CREATE POLICY "course_enrollments_select_scoped" ON public.course_enrollments
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR student_id = public.current_linked_student_id()
  );

-- ---- DISCOUNTS ----
DROP POLICY IF EXISTS "discounts_select_active" ON public.discounts;
CREATE POLICY "discounts_select_active" ON public.discounts
  FOR SELECT TO authenticated
  USING (is_active = true);

-- ---- NOTIFICATIONS (STRICT PER-USER ISOLATION) ----
DROP POLICY IF EXISTS "notifications_strict_own_select" ON public.notifications;
CREATE POLICY "notifications_strict_own_select" ON public.notifications
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "notifications_strict_own_insert" ON public.notifications;
CREATE POLICY "notifications_strict_own_insert" ON public.notifications
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "notifications_strict_own_update" ON public.notifications;
CREATE POLICY "notifications_strict_own_update" ON public.notifications
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "notifications_strict_own_delete" ON public.notifications;
CREATE POLICY "notifications_strict_own_delete" ON public.notifications
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- ---- MEDIA ASSETS ----
DROP POLICY IF EXISTS "media_assets_select_scoped" ON public.media_assets;
CREATE POLICY "media_assets_select_scoped" ON public.media_assets
  FOR SELECT TO anon, authenticated
  USING (
    folder LIKE 'gyavu/diagrams%'
    OR folder LIKE 'gyavu/brand%'
    OR uploader_id = auth.uid()
  );

DROP POLICY IF EXISTS "media_assets_insert_own" ON public.media_assets;
CREATE POLICY "media_assets_insert_own" ON public.media_assets
  FOR INSERT TO authenticated
  WITH CHECK (uploader_id = auth.uid());

DROP POLICY IF EXISTS "media_assets_delete_own" ON public.media_assets;
CREATE POLICY "media_assets_delete_own" ON public.media_assets
  FOR DELETE TO authenticated
  USING (uploader_id = auth.uid());

-- ---- APP SETTINGS ----
DROP POLICY IF EXISTS "app_settings_public_read" ON public.app_settings;
CREATE POLICY "app_settings_public_read" ON public.app_settings
  FOR SELECT TO anon, authenticated
  USING (true);

-- ---- WEEKLY SYNC LOGS ----
DROP POLICY IF EXISTS "weekly_sync_logs_auth_read" ON public.weekly_sync_logs;
CREATE POLICY "weekly_sync_logs_auth_read" ON public.weekly_sync_logs
  FOR SELECT TO authenticated
  USING (true);
