-- =============================================================================
-- 0010_ai
-- AI conversation history, messages (for context + usage counting), and cached
-- daily insights so we don't call Gemini on every dashboard load.
-- =============================================================================

create table public.ai_conversations (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index ai_conv_user_idx on public.ai_conversations (user_id, updated_at desc);
create trigger ai_conv_set_updated_at before update on public.ai_conversations
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.ai_conversations');

create table public.ai_messages (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  conversation_id uuid not null references public.ai_conversations (id) on delete cascade,
  role            text not null check (role in ('user','assistant','system')),
  content         text not null,
  token_count     int,
  created_at      timestamptz not null default now()
);
create index ai_msg_conv_idx on public.ai_messages (conversation_id, created_at);
create index ai_msg_user_day_idx on public.ai_messages (user_id, created_at);
select public.apply_owner_rls('public.ai_messages');

create table public.ai_insights (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  kind          text not null default 'daily_briefing',
  content       text not null,
  generated_for date not null default current_date,
  created_at    timestamptz not null default now(),
  unique (user_id, kind, generated_for)
);
create index ai_insights_user_idx on public.ai_insights (user_id, generated_for desc);
select public.apply_owner_rls('public.ai_insights');
