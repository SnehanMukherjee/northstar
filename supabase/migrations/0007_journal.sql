-- =============================================================================
-- 0007_journal
-- Dated journal entries with mood, tags, and full-text search support.
-- =============================================================================

create table public.journal_entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  entry_date  date not null default current_date,
  title       text,
  content     text,
  mood        int check (mood between 1 and 5),
  tags        text[] not null default '{}',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index journal_user_date_idx on public.journal_entries (user_id, entry_date desc);
-- Full-text search over title + content for the journal search + command palette.
create index journal_fts_idx on public.journal_entries
  using gin (to_tsvector('english', coalesce(title,'') || ' ' || coalesce(content,'')));
create trigger journal_set_updated_at before update on public.journal_entries
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.journal_entries');
