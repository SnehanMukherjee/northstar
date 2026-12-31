# NORTHSTAR — Deployment Guide

This takes NORTHSTAR from the repo to a live, installable web app you log into and
use. Follow the steps in order. Each "**You:**" step needs an account or credential
only you can provide.

## Overview

```
GitHub repo ──> Vercel (hosts the React app)
                   │  VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY
                   ▼
              Supabase (Postgres + Auth + Edge Functions)
                   │  GEMINI_API_KEY (secret) for Northstar AI
                   ▼
              Google Gemini API
```

---

## 1. Create the Supabase project — **You**

1. Go to <https://supabase.com> → **New project**. Pick a name and a strong DB
   password. Choose a region close to you.
2. When it finishes provisioning, open **Project Settings → API** and copy:
   - **Project URL** → this is `VITE_SUPABASE_URL`
   - **anon public** key → this is `VITE_SUPABASE_ANON_KEY`
   - **service_role** key → keep secret, used only for Edge Functions.

## 2. Apply the database schema

Install the Supabase CLI: <https://supabase.com/docs/guides/cli> (`npm i -g supabase`).

```bash
cd northstar
supabase login                       # opens browser to authorize
supabase link --project-ref <your-project-ref>   # ref is in the project URL
supabase db push                     # applies all migrations in supabase/migrations
```

This creates every table, RLS policy, trigger, view, and the search function.

Then regenerate the TypeScript types from the live schema (keeps them exact):

```bash
supabase gen types typescript --linked > src/types/database.types.ts
```

## 3. Enable auth providers — **You**

- **Email** works out of the box.
- **Google:** Supabase dashboard → **Authentication → Providers → Google** →
  enable, and paste a Google OAuth client ID/secret (create at
  <https://console.cloud.google.com/apis/credentials>). Set the authorized
  redirect URI to the value Supabase shows.
- In **Authentication → URL Configuration**, set the **Site URL** to your Vercel
  domain (after step 5) so email/OAuth redirects work.

## 4. Deploy the Edge Functions (AI + account deletion)

```bash
# Set secrets (NEVER commit these)
supabase secrets set GEMINI_API_KEY=<your-gemini-key>
supabase secrets set GEMINI_MODEL=gemini-1.5-flash     # optional
supabase secrets set AI_DAILY_LIMIT=50                 # optional

# Deploy both functions
supabase functions deploy northstar-ai
supabase functions deploy delete-account
```

- Get a Gemini key at <https://aistudio.google.com/app/apikey>. — **You**
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are provided
  to functions automatically by Supabase; you don't set those.

> The app works fully without the AI functions deployed — the AI chat and briefing
> will just show a "not configured" message until you complete this step.

## 5. Deploy the frontend to Vercel — **You**

1. Go to <https://vercel.com> → **Add New → Project** → import
   `SnehanMukherjee/northstar` from GitHub.
2. Framework preset: **Vite** (auto-detected; `vercel.json` is already set).
3. Add **Environment Variables** (Production + Preview):
   - `VITE_SUPABASE_URL` = your Supabase URL
   - `VITE_SUPABASE_ANON_KEY` = your anon key
4. **Deploy.** Vercel builds (`npm run build`) and gives you a public URL.
5. Copy that URL back into Supabase **Authentication → URL Configuration → Site
   URL** (and add it to **Redirect URLs**).

## 6. First login & onboarding

1. Open your Vercel URL → **Sign up** with email (or Google).
2. The onboarding dialog appears: **Explore with demo data** populates realistic
   sample data across every module; **Start fresh** begins empty.
3. You can reload or clear demo data anytime in **Settings**.

## 7. Install as an app (PWA)

- Add the three PWA icons first (see `public/ICONS_README.md`) and redeploy.
- **iPhone (Safari):** Share → **Add to Home Screen**.
- **Desktop (Chrome/Edge):** the install icon in the address bar.

---

## Verifying it works

- **Auth:** sign up, sign out, sign back in.
- **Data persists:** add a task, refresh — it's still there.
- **Interconnection:** add a course + assignment with a due date → it shows in the
  Planner calendar and feeds the Dashboard.
- **AI:** open Northstar AI, ask "how does my week look?" (needs step 4).
- **RLS:** run the security test (see README) against your project.

## Costs

- Supabase free tier is enough to start.
- Vercel hobby tier is free for personal projects.
- Gemini: billed per token; `gemini-1.5-flash` is inexpensive and the daily cap
  (`AI_DAILY_LIMIT`) bounds usage. Monitor in Google AI Studio.

## Security recap

- Row-Level Security is on for every table — users only ever see their own rows.
- The anon key is safe in the browser; service-role and Gemini keys live only in
  Supabase function secrets.
- Account deletion cascades all data via `ON DELETE CASCADE`.
