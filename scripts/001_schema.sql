-- ひとこと日記: Supabase スキーマ
-- Supabase の SQL Editor（または Supabase MCP）で一度だけ実行してください。

begin;

-- 日記本文。ai_comment はサーバー（service_role）だけが書き込めます。
create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  ai_comment text,
  created_at timestamptz not null default now()
);
create index if not exists entries_user_created_idx on public.entries (user_id, created_at desc);

alter table public.entries enable row level security;
revoke all on public.entries from anon, authenticated;
grant select, delete on public.entries to authenticated;
grant insert (body) on public.entries to authenticated;
grant all on public.entries to service_role;

create policy "entries_select_own" on public.entries
  for select to authenticated using (auth.uid() = user_id);
create policy "entries_insert_own" on public.entries
  for insert to authenticated with check (auth.uid() = user_id);
create policy "entries_delete_own" on public.entries
  for delete to authenticated using (auth.uid() = user_id);

-- Stripe サブスクリプションの状態。Webhook（service_role）だけが書き込みます。
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  status text not null default 'none',
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;
revoke all on public.subscriptions from anon, authenticated;
grant select on public.subscriptions to authenticated;
grant all on public.subscriptions to service_role;

create policy "subscriptions_select_own" on public.subscriptions
  for select to authenticated using (auth.uid() = user_id);

-- 月ごとの AI コメント利用回数（日本時間の YYYY-MM 単位）
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  period text not null,
  used integer not null default 0 check (used >= 0),
  primary key (user_id, period)
);

alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;
grant select on public.ai_usage to authenticated;
grant all on public.ai_usage to service_role;

create policy "ai_usage_select_own" on public.ai_usage
  for select to authenticated using (auth.uid() = user_id);

-- 上限内なら 1 回分を原子的に消費して true を返す
create or replace function public.consume_ai_credit(p_user_id uuid, p_limit integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_period text := to_char(now() at time zone 'Asia/Tokyo', 'YYYY-MM');
  v_used integer;
begin
  if p_limit < 1 then
    return false;
  end if;

  insert into public.ai_usage as u (user_id, period, used)
  values (p_user_id, v_period, 1)
  on conflict (user_id, period) do update
    set used = u.used + 1
    where u.used < p_limit
  returning u.used into v_used;

  return v_used is not null;
end;
$$;

-- AI 呼び出しが失敗したときに 1 回分を戻す
create or replace function public.refund_ai_credit(p_user_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.ai_usage
  set used = greatest(used - 1, 0)
  where user_id = p_user_id
    and period = to_char(now() at time zone 'Asia/Tokyo', 'YYYY-MM');
$$;

revoke all on function public.consume_ai_credit(uuid, integer) from public, anon, authenticated;
revoke all on function public.refund_ai_credit(uuid) from public, anon, authenticated;
grant execute on function public.consume_ai_credit(uuid, integer) to service_role;
grant execute on function public.refund_ai_credit(uuid) to service_role;

commit;
