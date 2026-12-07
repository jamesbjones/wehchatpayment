create extension if not exists pgcrypto;

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  description text check (char_length(coalesce(description, '')) <= 300),
  amount_cny integer not null check (amount_cny between 1 and 1000000),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists services_active_created_idx on public.services (active, created_at);
create index if not exists services_teacher_id_idx on public.services (teacher_id);

alter table public.services enable row level security;
create policy "Anyone can view active classes" on public.services for select using (active = true or auth.uid() = teacher_id);
create policy "Teachers can create their own classes" on public.services for insert with check (auth.uid() = teacher_id);
create policy "Teachers can update their own classes" on public.services for update using (auth.uid() = teacher_id) with check (auth.uid() = teacher_id);
create policy "Teachers can delete their own classes" on public.services for delete using (auth.uid() = teacher_id);

grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  checkout_session_id text not null unique,
  service_id uuid references public.services(id) on delete set null,
  teacher_id uuid not null references auth.users(id) on delete cascade,
  amount_cny integer not null,
  currency text not null default 'cny',
  status text not null default 'paid',
  created_at timestamptz not null default now()
);

alter table public.payments enable row level security;
create policy "Teachers can view their own payments" on public.payments for select using (auth.uid() = teacher_id);
grant select on public.payments to authenticated;
