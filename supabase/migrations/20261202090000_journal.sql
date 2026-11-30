-- =====================================================================
-- Journal des modifications du dashboard
-- (bloc « Dernières modifications » du tableau de bord).
-- Privé : lisible et modifiable par les admins seulement.
-- =====================================================================

create table public.activity_log (
  id uuid primary key default gen_random_uuid(),
  text text not null check (char_length(btrim(text)) between 1 and 300),
  created_at timestamptz not null default now()
);
comment on table public.activity_log is 'Dernières modifications faites dans le dashboard.';

create index activity_log_created_idx on public.activity_log (created_at desc);

alter table public.activity_log enable row level security;

create policy activity_log_admin_all on public.activity_log
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant select, insert, delete on public.activity_log to authenticated;
grant all on public.activity_log to service_role;
