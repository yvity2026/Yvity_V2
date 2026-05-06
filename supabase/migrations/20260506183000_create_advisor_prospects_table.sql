create table if not exists public.advisor_prospects (
  id uuid primary key default gen_random_uuid(),
  advisor_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  phone_number text not null,
  email text not null,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_advisor_prospects_advisor_created_at
on public.advisor_prospects(advisor_id, created_at desc);

drop trigger if exists advisor_prospects_updated_at on public.advisor_prospects;

create trigger advisor_prospects_updated_at
before update on public.advisor_prospects
for each row
execute function public.update_updated_at();

alter table public.advisor_prospects enable row level security;

drop policy if exists "own prospects all" on public.advisor_prospects;

create policy "own prospects all"
on public.advisor_prospects
for all
to authenticated
using (auth.uid() = advisor_id)
with check (auth.uid() = advisor_id);
