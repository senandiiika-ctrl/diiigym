-- diiiGYM initial fitness tracking schema
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  sex text not null default 'male' check (sex in ('male','female','other','prefer_not_to_say')),
  age smallint check (age between 13 and 100),
  height_cm numeric(5,2) check (height_cm between 80 and 250),
  starting_weight_kg numeric(5,2) check (starting_weight_kg between 20 and 400),
  target_weight_kg numeric(5,2) check (target_weight_kg between 20 and 400),
  activity_level text not null default 'light' check (activity_level in ('sedentary','light','moderate','active','very_active')),
  training_days_per_week smallint not null default 4 check (training_days_per_week between 0 and 7),
  daily_calorie_goal integer not null default 1850 check (daily_calorie_goal between 800 and 10000),
  protein_goal_g numeric(6,2) not null default 135 check (protein_goal_g between 0 and 1000),
  carbs_goal_g numeric(6,2) not null default 195 check (carbs_goal_g between 0 and 1500),
  fat_goal_g numeric(6,2) not null default 59 check (fat_goal_g between 0 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  meal_date date not null default (now() at time zone 'Asia/Jakarta')::date,
  eaten_at timestamptz not null default now(),
  name text not null check (char_length(trim(name)) between 1 and 160),
  calories_kcal integer not null check (calories_kcal between 0 and 10000),
  protein_g numeric(7,2) not null default 0 check (protein_g between 0 and 1000),
  carbs_g numeric(7,2) not null default 0 check (carbs_g between 0 and 1500),
  fat_g numeric(7,2) not null default 0 check (fat_g between 0 and 1000),
  icon text not null default '🥗',
  created_at timestamptz not null default now()
);
create table if not exists public.water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default (now() at time zone 'Asia/Jakarta')::date,
  amount_ml integer not null check (amount_ml between 1 and 5000),
  created_at timestamptz not null default now()
);
create table if not exists public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default (now() at time zone 'Asia/Jakarta')::date,
  weight_kg numeric(5,2) not null check (weight_kg between 20 and 400),
  notes text check (notes is null or char_length(notes) <= 500),
  created_at timestamptz not null default now()
);
create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_date date not null default (now() at time zone 'Asia/Jakarta')::date,
  workout_day text not null,
  title text not null,
  focus text,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  duration_seconds integer check (duration_seconds is null or duration_seconds between 0 and 86400),
  exercise_checks jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists meals_user_date_idx on public.meals(user_id, meal_date desc, eaten_at desc);
create index if not exists water_logs_user_date_idx on public.water_logs(user_id, log_date desc, created_at desc);
create index if not exists weight_logs_user_date_idx on public.weight_logs(user_id, log_date desc, created_at desc);
create index if not exists workout_sessions_user_date_idx on public.workout_sessions(user_id, workout_date desc, started_at desc);
alter table public.profiles enable row level security;
alter table public.meals enable row level security;
alter table public.water_logs enable row level security;
alter table public.weight_logs enable row level security;
alter table public.workout_sessions enable row level security;
create policy "Users can view own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Users can insert own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users can update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Users manage own meals" on public.meals for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own water logs" on public.water_logs for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own weight logs" on public.weight_logs for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own workout sessions" on public.workout_sessions for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.profiles, public.meals, public.water_logs, public.weight_logs, public.workout_sessions to authenticated;
