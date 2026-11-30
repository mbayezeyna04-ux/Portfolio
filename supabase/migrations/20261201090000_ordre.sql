-- =====================================================================
-- Réorganisation des projets et des catégories en une seule requête
-- (glisser-déposer et flèches du dashboard).
-- security invoker : les règles RLS s'appliquent, donc admins seulement.
-- =====================================================================

-- Donne à chaque projet de la liste la position de son rang (0, 1, 2...).
create function public.reorder_projects(ids uuid[])
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.projects p
  set position = t.ord - 1
  from unnest(ids) with ordinality as t (id, ord)
  where p.id = t.id and p.position is distinct from t.ord - 1;
$$;

-- Même chose pour les catégories (ordre des filtres de la page Réalisations).
create function public.reorder_categories(ids uuid[])
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.categories c
  set position = t.ord - 1
  from unnest(ids) with ordinality as t (id, ord)
  where c.id = t.id and c.position is distinct from t.ord - 1;
$$;

revoke all on function public.reorder_projects(uuid[]) from public, anon;
revoke all on function public.reorder_categories(uuid[]) from public, anon;
grant execute on function public.reorder_projects(uuid[]) to authenticated, service_role;
grant execute on function public.reorder_categories(uuid[]) to authenticated, service_role;
