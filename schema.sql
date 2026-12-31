create table if not exists public.metropolis (
 code text primary key,
 state jsonb not null
);
alter table public.metropolis enable row level security;
revoke all on public.metropolis from anon, authenticated;

alter table public.metropolis add column if not exists motion jsonb;
create table if not exists public.metropolis_checkpoints (
 code text references public.metropolis(code) on delete cascade,
 chapter smallint check (chapter between 1 and 22),
 snapshot jsonb not null,
 primary key(code, chapter)
);
alter table public.metropolis_checkpoints enable row level security;
revoke all on public.metropolis_checkpoints from anon, authenticated;
