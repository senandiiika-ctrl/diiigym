# diiiGYM

Personal gym and nutrition companion built with React, Vite, and Supabase.

## Stack

- React + Vite
- Supabase Auth + Postgres
- Row Level Security (RLS) for per-user data isolation
- Installable iPhone-first PWA foundation

## Local setup

1. Install Node.js LTS.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. Run `npm install` and `npm run dev`.

## Supabase setup

The initial schema is in `supabase/migrations/202612270001_initial_fitness_schema.sql`.

Tables:
- `profiles`
- `meals`
- `water_logs`
- `weight_logs`
- `workout_sessions`

All user-owned tables have Row Level Security enabled and policies scoped to `auth.uid()`.

### Google OAuth

In Supabase Dashboard → Authentication → Sign In / Providers:
1. Enable Google.
2. Add the Google OAuth Client ID and Client Secret from Google Cloud Console.
3. Set the Google OAuth redirect URI to `https://iwuzlhenkduyonqdmgbh.supabase.co/auth/v1/callback`.
4. Add the deployed app origin (and local `http://localhost:5173` while developing) to Authentication → URL Configuration → Redirect URLs.

Never commit `.env.local`, OAuth client secrets, or Supabase secret/service-role keys. The frontend uses only the publishable key.

## Current implementation

- Google sign-in screen (requires Google provider credentials to be enabled in Supabase).
- User-specific meal, hydration, weight, and workout-session records.
- Supabase session persistence and sign-out.
- Local-first PWA manifest foundation; offline queue/service-worker support is a later phase.
