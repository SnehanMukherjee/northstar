# Shared cross-module query layer

Hooks here read **aggregate SQL views / RPCs** that join across modules
(`dashboard_today`, `weekly_review`, `planner_items`, `search_all`). This is the
only place allowed to pull data from multiple features at once.

Rules:

- Features own their own CRUD hooks (in `src/features/<module>/hooks/`).
- Features must **not** import each other. Cross-module reads go through a view
  here, so the join happens in Postgres (fast, and still under Row-Level
  Security).
- Each hook is a thin TanStack Query wrapper around a typed Supabase call.

These views are created by migrations in Phase 1+, so the concrete hooks are
added then. This folder is intentionally a stub during Phase 0.
