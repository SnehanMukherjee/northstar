# NORTHSTAR

Your personal operating system — one dashboard to organize, manage, and improve
every area of your life: planning, academics, goals and habits, finances,
wellness, career, journaling, analytics, and an AI assistant that understands your
data.

> **Status:** Feature-complete v1. All 10 modules are built and interconnected,
> with onboarding, demo data, settings (export + account deletion), and the
> Northstar AI assistant. CI (typecheck + lint + tests + build) is green.
> To take it live, follow **[DEPLOYMENT.md](./DEPLOYMENT.md)**.
>
> **Modules:** Dashboard · Planner · Academics · Goals & Habits · Finances ·
> Wellness · Career · Journal · Analytics · Northstar AI.
> Full specs in `../.kiro/specs/northstar/`.

## Tech stack

| Layer               | Technology                                           |
| ------------------- | ---------------------------------------------------- |
| UI                  | React 18 + TypeScript                                |
| Build / dev         | Vite 6                                               |
| Styling             | Tailwind CSS v3 (design tokens as CSS variables)     |
| UI primitives       | Radix UI + custom components, `cmdk` command palette |
| Data / server state | TanStack Query                                       |
| Forms / validation  | React Hook Form + Zod                                |
| Routing             | React Router v7                                      |
| Backend             | Supabase (Postgres + Auth + Edge Functions)          |
| AI                  | Google Gemini (via a server-side Edge Function)      |
| PWA                 | vite-plugin-pwa (installable on iPhone + desktop)    |
| Tests               | Vitest + React Testing Library                       |

## Architecture in one paragraph

The browser talks directly to Supabase for ordinary data. **Postgres Row-Level
Security (RLS) enforces, in the database, that a user can only ever read or write
their own rows** — not just the UI. Anything needing a secret (the Gemini API key)
or heavier logic runs in a **Supabase Edge Function** (trusted server code), so no
secret ever ships to the browser. Features are self-contained folders under
`src/features/` and connect to each other through database IDs and shared SQL
views, never by importing one another. Full detail in
`../.kiro/specs/northstar/design.md`.

## Project structure

```
src/
  app/            App shell: providers, router, auth, the mobile-first layout
    shell/        Sidebar, bottom nav, top bar, quick-add, command palette, registries
  components/     Shared components
    ui/           Design-system primitives (Button, Card, Dialog, Sheet, ...)
  features/       One folder per module (dashboard, planner, academics, ...)
  hooks/          Cross-cutting hooks
  lib/            supabase client, query client, env validation, utils
    queries/      Shared cross-module aggregate hooks (dashboard, weekly review)
  styles/         Tailwind entry + design tokens
  types/          Generated Supabase types
supabase/
  migrations/     SQL migrations (source of truth for the schema)
  tests/          RLS security verification
```

## Prerequisites

- **Node.js 20+** and npm
- A **Supabase** project (free tier is fine): <https://supabase.com>
- The **Supabase CLI** for migrations / local dev: <https://supabase.com/docs/guides/cli>
- A **Google Gemini API key** (only needed once the AI module is built)

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Create your local env file and fill in values
cp .env.example .env.local
```

Fill in `.env.local`:

| Variable                 | Where to find it                            | Safe in browser?                             |
| ------------------------ | ------------------------------------------- | -------------------------------------------- |
| `VITE_SUPABASE_URL`      | Supabase dashboard → Project Settings → API | Yes                                          |
| `VITE_SUPABASE_ANON_KEY` | Supabase dashboard → Project Settings → API | Yes (only works with a logged-in user + RLS) |

> **Never** put the Supabase **service-role key** or the **Gemini API key** in
> `.env.local` or any `VITE_` variable — they would be exposed in the browser
> bundle. Those are set as Edge Function secrets in the Supabase dashboard:
>
> ```bash
> supabase secrets set GEMINI_API_KEY=...
> supabase secrets set GEMINI_MODEL=gemini-1.5-flash
> ```

### Database

Apply the migrations to your Supabase project:

```bash
# Link the CLI to your project (one time)
supabase link --project-ref YOUR-PROJECT-REF

# Push migrations
supabase db push
```

For local development with a full Postgres + Auth stack:

```bash
supabase start        # boots local Supabase (Docker)
supabase db reset     # applies all migrations to the local DB
```

Then regenerate the TypeScript types from the schema:

```bash
npm run db:types
```

### Auth providers

Email/password works out of the box. To enable Google sign-in, add Google OAuth
credentials in the Supabase dashboard (Authentication → Providers → Google). The
app is written provider-agnostically — enabling Apple later is a one-line flip in
`src/features/auth/providers.ts` plus configuring it in Supabase.

## Development commands

| Command              | What it does                                 |
| -------------------- | -------------------------------------------- |
| `npm run dev`        | Start the Vite dev server (hot reload)       |
| `npm run build`      | Typecheck and build for production (`dist/`) |
| `npm run preview`    | Serve the production build locally           |
| `npm run typecheck`  | Type-check without emitting                  |
| `npm run lint`       | Run ESLint (zero warnings allowed)           |
| `npm run format`     | Format with Prettier                         |
| `npm test`           | Run unit tests (Vitest)                      |
| `npm run test:watch` | Watch-mode unit tests                        |
| `npm run db:types`   | Regenerate Supabase types from the local DB  |

### Running the RLS security tests

These need a running local Supabase and verify that one user cannot access
another user's data:

```bash
supabase start
export SUPABASE_URL=http://127.0.0.1:54321
export SUPABASE_ANON_KEY=<local anon key from `supabase status`>
export SUPABASE_SERVICE_ROLE_KEY=<local service-role key from `supabase status`>
npx vitest run --config vitest.integration.config.ts
```

## PWA / installing on a device

Run a production build (`npm run build && npm run preview`) and open it over
HTTPS. Add the three PWA icons first — see `public/ICONS_README.md`. On iPhone use
Safari → Share → **Add to Home Screen**; on desktop Chrome/Edge use the install
icon in the address bar.

## Deployment

`vercel.json` configures a Vite build with SPA rewrites. Set `VITE_SUPABASE_URL`
and `VITE_SUPABASE_ANON_KEY` in your hosting provider's environment settings. CI
(`.github/workflows/ci.yml`) runs typecheck, lint, tests, and build on every push
and pull request.

## Security notes

- RLS is enabled on every user table; policies restrict access to `auth.uid()`.
- The RLS test suite is a release gate — it must pass before auth-backed features
  ship.
- Secrets live only in Supabase Edge Function settings, never in the client.
- Deleting an auth user cascades to all of their data (`on delete cascade`).
