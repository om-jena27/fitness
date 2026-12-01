-- ==============================================================================
-- PEAKFORM FITNESS PLATFORM - PRODUCTION SUPABASE POSTGRESQL SCHEMA
-- Includes Row Level Security (RLS) to enforce strictly private athlete records.
-- ==============================================================================

-- 1. Athlete Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL DEFAULT 'PeakForm Athlete',
  weight_kg NUMERIC(5,2) NOT NULL DEFAULT 75.0,
  height_cm NUMERIC(5,2) NOT NULL DEFAULT 175.0,
  age INTEGER NOT NULL DEFAULT 25,
  gender TEXT NOT NULL DEFAULT 'Male',
  body_condition TEXT NOT NULL DEFAULT 'Athletic & Defined',
  goal TEXT NOT NULL DEFAULT 'Build Lean Muscle & Progressive Overload',
  target_weight_kg NUMERIC(5,2) NOT NULL DEFAULT 75.0,
  weight_unit TEXT NOT NULL DEFAULT 'kg',
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" 
  ON public.profiles FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" 
  ON public.profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- 2. Custom Workout Plans / Routines
CREATE TABLE IF NOT EXISTS public.workout_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'Custom',
  exercises JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE public.workout_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own workout plans" 
  ON public.workout_plans FOR ALL 
  USING (auth.uid() = user_id);

-- 3. Workout Sessions
CREATE TABLE IF NOT EXISTS public.workout_sessions (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  name TEXT NOT NULL,
  start_time TEXT,
  end_time TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT true,
  total_volume_kg NUMERIC(10,2) NOT NULL DEFAULT 0,
  calories_burned INTEGER DEFAULT 0,
  total_sets INTEGER DEFAULT 0,
  total_reps INTEGER DEFAULT 0,
  muscles_targeted TEXT[] DEFAULT '{}',
  intensity_rating TEXT,
  peak_form_score NUMERIC(3,1) DEFAULT 8.0,
  plan_id TEXT,
  xp_awarded INTEGER DEFAULT 0,
  exercises JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE public.workout_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own workout sessions" 
  ON public.workout_sessions FOR ALL 
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_workout_sessions_user_date 
  ON public.workout_sessions(user_id, date DESC);

-- 4. Daily Nutrition Logs
CREATE TABLE IF NOT EXISTS public.nutrition_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  meal_type TEXT NOT NULL,
  food_name TEXT NOT NULL,
  servings NUMERIC(4,2) NOT NULL DEFAULT 1.0,
  calories INTEGER NOT NULL DEFAULT 0,
  protein NUMERIC(6,1) NOT NULL DEFAULT 0,
  carbs NUMERIC(6,1) NOT NULL DEFAULT 0,
  fat NUMERIC(6,1) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE public.nutrition_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own nutrition logs" 
  ON public.nutrition_logs FOR ALL 
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_nutrition_logs_user_date 
  ON public.nutrition_logs(user_id, date);

-- 5. Body Measurements & Metrics
CREATE TABLE IF NOT EXISTS public.body_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  weight_kg NUMERIC(5,2) NOT NULL,
  body_fat_pct NUMERIC(4,1),
  waist_cm NUMERIC(5,1),
  chest_cm NUMERIC(5,1),
  arms_cm NUMERIC(5,1),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE public.body_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own body metrics" 
  ON public.body_metrics FOR ALL 
  USING (auth.uid() = user_id);

-- 6. Recovery & Readiness Logs
CREATE TABLE IF NOT EXISTS public.recovery_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  sleep_hours NUMERIC(4,1) NOT NULL DEFAULT 7.5,
  soreness_level INTEGER NOT NULL DEFAULT 2,
  fatigue_level INTEGER NOT NULL DEFAULT 2,
  sore_muscles TEXT[] DEFAULT '{}',
  user_readiness_rating INTEGER NOT NULL DEFAULT 4,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE public.recovery_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own recovery logs" 
  ON public.recovery_logs FOR ALL 
  USING (auth.uid() = user_id);
