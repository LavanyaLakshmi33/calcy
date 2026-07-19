create extension if not exists pgcrypto;

create table if not exists public.calculations (
  id uuid primary key default gen_random_uuid(),
  calculator_type text not null,
  expression text not null,
  result text not null,
  metadata jsonb not null default '{}'::jsonb,
  device text,
  browser text,
  ip_address text,
  created_at timestamptz not null default now()
);

create index if not exists calculations_created_at_idx on public.calculations (created_at desc);
create index if not exists calculations_type_idx on public.calculations (calculator_type);

alter table public.calculations enable row level security;
-- No public database policies are required: all browser requests go through protected server routes.
