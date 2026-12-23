create table if not exists public.metropolis (
 code text primary key,
 state jsonb not null
);
alter table public.metropolis enable row level security;
revoke all on public.metropolis from anon, authenticated;
