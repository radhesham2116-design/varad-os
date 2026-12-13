-- VARAD.OS cloud storage schema
create table if not exists public.varad_os_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.varad_os_data enable row level security;
drop policy if exists "Users read own VARAD OS data" on public.varad_os_data;
create policy "Users read own VARAD OS data" on public.varad_os_data for select to authenticated using (auth.uid()=user_id);
drop policy if exists "Users insert own VARAD OS data" on public.varad_os_data;
create policy "Users insert own VARAD OS data" on public.varad_os_data for insert to authenticated with check (auth.uid()=user_id);
drop policy if exists "Users update own VARAD OS data" on public.varad_os_data;
create policy "Users update own VARAD OS data" on public.varad_os_data for update to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
grant select,insert,update on public.varad_os_data to authenticated;
