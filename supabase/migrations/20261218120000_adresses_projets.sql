-- Adresses propres pour les pages projet (ex. « gkow-spa » devient « glow-spa »).
-- Sans risque : une adresse n'est changée que si la nouvelle est libre.
-- Les anciennes adresses continuent de fonctionner (redirection dans la page projet).

-- 1. Libère les adresses encore occupées par des projets mis à la corbeille.
update public.projects
set slug = slug || '-ancien-' || substr(replace(id::text, '-', ''), 1, 6)
where deleted_at is not null
  and slug in ('glow-spa', 'maison-afrik', 'obsidian', 'ocea', 'studio-horizon', 'clarvya', 'zeynaaa');

-- 2. Renomme, puis met à jour les statistiques de visite pour garder l'historique.
do $$
declare
  r record;
begin
  for r in
    select * from (values
      ('gkow-spa', 'glow-spa'),
      ('maison-afrik-2', 'maison-afrik'),
      ('obsidian-2', 'obsidian'),
      ('ocea-2', 'ocea'),
      ('studio-horizon-3', 'studio-horizon'),
      ('clarvya-2', 'clarvya'),
      ('jmbhvghyf', 'zeynaaa')
    ) as t(old_slug, new_slug)
  loop
    if exists (select 1 from public.projects where slug = r.old_slug)
       and not exists (select 1 from public.projects where slug = r.new_slug) then
      update public.projects set slug = r.new_slug where slug = r.old_slug;
      update public.page_views set project_slug = r.new_slug where project_slug = r.old_slug;
      update public.page_views set path = '/realisations/' || r.new_slug where path = '/realisations/' || r.old_slug;
    end if;
  end loop;
end $$;
