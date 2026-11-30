-- =====================================================================
-- Statistiques de visites, respectueuses de la vie privée.
-- Une ligne par page vue. Pas de cookie, pas d'adresse IP : « visitor » est
-- une empreinte qui change chaque jour (impossible de suivre quelqu'un
-- d'un jour à l'autre). Écriture par le serveur seulement, lecture par les admins.
-- =====================================================================

create table public.page_views (
  id uuid primary key default gen_random_uuid(),
  path text not null check (char_length(path) between 1 and 200),
  project_slug text check (project_slug is null or char_length(project_slug) between 1 and 100),
  visitor text not null check (char_length(visitor) between 8 and 64),
  created_at timestamptz not null default now()
);
comment on table public.page_views is 'Pages vues du site public (sans cookie ni adresse IP).';

create index page_views_created_idx on public.page_views (created_at);
create index page_views_project_idx on public.page_views (project_slug, created_at) where project_slug is not null;

alter table public.page_views enable row level security;

create policy page_views_admin_select on public.page_views
  for select to authenticated
  using ((select public.is_admin()));
create policy page_views_admin_delete on public.page_views
  for delete to authenticated
  using ((select public.is_admin()));

revoke all on public.page_views from anon;
grant select, delete on public.page_views to authenticated;
grant all on public.page_views to service_role;

-- Résumé pour l'écran Statistiques du dashboard (calculé dans la base,
-- donc juste même avec beaucoup de visites). security invoker : admins seulement.
create function public.stats_summary(days integer default 30)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with v as (
    select path, project_slug, visitor, created_at
    from public.page_views
    where created_at >= now() - make_interval(days => days)
  )
  select jsonb_build_object(
    'views', (select count(*) from v),
    'visitors', (select count(distinct visitor) from v),
    'projectViews', (select count(*) from v where project_slug is not null),
    'messages', (select count(*) from public.messages where created_at >= now() - make_interval(days => days)),
    'top', coalesce((
      select jsonb_agg(t order by t.n desc)
      from (
        select project_slug as slug, count(*) as n
        from v where project_slug is not null
        group by project_slug order by count(*) desc limit 5
      ) t
    ), '[]'::jsonb),
    'pages', coalesce((
      select jsonb_agg(t order by t.n desc)
      from (select path, count(*) as n from v group by path order by count(*) desc limit 6) t
    ), '[]'::jsonb),
    'weeks', coalesce((
      select jsonb_agg(w order by w.week)
      from (
        select date_trunc('week', created_at)::date as week, count(*) as n
        from public.page_views
        where project_slug is not null and created_at >= date_trunc('week', now()) - interval '11 weeks'
        group by 1
      ) w
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.stats_summary(integer) from public, anon;
grant execute on function public.stats_summary(integer) to authenticated, service_role;
