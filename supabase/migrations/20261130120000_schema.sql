-- =====================================================================
-- Portfolio de Seynabou Mbaye : schéma de la base
-- Tables, contraintes, index, sécurité (RLS), droits (GRANT),
-- stockage des images et vidage automatique de la corbeille.
--
-- Rappel : la création automatique des droits sur les nouvelles tables
-- est désactivée dans ce projet. Chaque droit est donc donné ici
-- explicitement, au strict nécessaire :
--   anon          : visiteurs du site, lecture du contenu public seulement ;
--   authenticated : comptes connectés, mais les règles RLS limitent tout
--                   aux comptes présents dans la table admins ;
--   service_role  : serveur uniquement (clé secrète), jamais dans le navigateur.
-- =====================================================================

grant usage on schema public to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- Fonction utilitaire : date de mise à jour automatique
-- ---------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- admins : comptes autorisés à gérer le site
-- ---------------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
comment on table public.admins is 'Comptes autorisés à utiliser le dashboard.';

-- Vrai si le compte connecté est administrateur.
-- security definer : lit admins sans repasser par ses propres règles RLS.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  );
$$;

-- ---------------------------------------------------------------------
-- media : images (fichiers de public/images ou du bucket « media »)
-- ---------------------------------------------------------------------
create table public.media (
  id uuid primary key default gen_random_uuid(),
  -- Chemin commençant par « / » : fichier du site (public/images/...).
  -- Sinon : chemin du fichier dans le bucket de stockage « media ».
  path text not null unique check (char_length(btrim(path)) between 1 and 500),
  name text not null default '' check (char_length(name) <= 200),
  alt text not null default '' check (char_length(alt) <= 300),
  width integer check (width > 0),
  height integer check (height > 0),
  size integer check (size >= 0),
  created_at timestamptz not null default now()
);
comment on table public.media is 'Médiathèque : une ligne par image, avec son texte alternatif.';

-- ---------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create unique index categories_name_key on public.categories (lower(btrim(name)));
create index categories_position_idx on public.categories (position);

-- ---------------------------------------------------------------------
-- projects
-- ---------------------------------------------------------------------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  client text not null default '' check (char_length(client) <= 120),
  type text not null default 'À préciser'
    check (type in ('Client réel', 'Projet personnel', 'Projet d''école', 'Concept', 'À préciser')),
  -- Affiche « Réalisé au sein du Label des Créatifs » sur la page du projet.
  agency_credit boolean not null default false,
  month smallint check (month between 1 and 12),
  year smallint check (year between 2000 and 2100),
  -- Facultatif : année de fin pour une période (ex. Logofolio « 2025 · 2026 »).
  year_end smallint check (year_end between 2000 and 2100),
  context text not null default '' check (char_length(context) <= 5000),
  work text not null default '' check (char_length(work) <= 5000),
  cover_media_id uuid references public.media (id) on delete restrict,
  published boolean not null default false,
  featured boolean not null default false,
  position integer not null default 0,
  -- Rempli quand le projet est mis à la corbeille.
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_month_needs_year check (month is null or year is not null),
  constraint projects_year_end_after_year check (year_end is null or (year is not null and year_end >= year)),
  constraint projects_published_needs_cover check (not published or cover_media_id is not null)
);
create index projects_public_idx on public.projects (position) where published and deleted_at is null;
create index projects_position_idx on public.projects (position);
create index projects_deleted_at_idx on public.projects (deleted_at) where deleted_at is not null;
create index projects_cover_media_idx on public.projects (cover_media_id);

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- Quatre projets au maximum mis en avant sur l'accueil (hors corbeille).
create function public.check_featured_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.featured and new.deleted_at is null and (
    select count(*) from public.projects p
    where p.featured and p.deleted_at is null and p.id <> new.id
  ) >= 4 then
    raise exception 'Quatre projets au maximum peuvent être mis en avant sur l''accueil.'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger projects_featured_limit
  before insert or update of featured, deleted_at on public.projects
  for each row execute function public.check_featured_limit();

-- ---------------------------------------------------------------------
-- project_categories : catégories d'un projet (au moins une, vérifié par le dashboard)
-- ---------------------------------------------------------------------
create table public.project_categories (
  project_id uuid not null references public.projects (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  primary key (project_id, category_id)
);
create index project_categories_category_idx on public.project_categories (category_id);

-- ---------------------------------------------------------------------
-- project_images : galerie ordonnée d'un projet
-- ---------------------------------------------------------------------
create table public.project_images (
  project_id uuid not null references public.projects (id) on delete cascade,
  media_id uuid not null references public.media (id) on delete restrict,
  position integer not null default 0,
  primary key (project_id, media_id)
);
create index project_images_media_idx on public.project_images (media_id);
create index project_images_order_idx on public.project_images (project_id, position);

-- ---------------------------------------------------------------------
-- site_content : textes des pages (JSON)
-- ---------------------------------------------------------------------
create table public.site_content (
  key text primary key check (key in ('home', 'process', 'faq', 'about', 'photos')),
  value jsonb not null default '{}'::jsonb check (jsonb_typeof(value) = 'object'),
  -- Case « J'ai vérifié » du dashboard (process et FAQ).
  verified boolean not null default false,
  updated_at timestamptz not null default now()
);

create trigger site_content_set_updated_at
  before update on public.site_content
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- messages : demandes reçues par le formulaire de contact
-- ---------------------------------------------------------------------
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  email text not null check (char_length(email) <= 254 and email ~ '^\S+@\S+\.\S+$'),
  phone text not null default '' check (char_length(phone) <= 40),
  project_type text not null check (char_length(btrim(project_type)) between 1 and 60),
  body text not null check (char_length(btrim(body)) between 10 and 5000),
  status text not null default 'nouveau' check (status in ('nouveau', 'lu', 'repondu', 'archive')),
  notes text not null default '' check (char_length(notes) <= 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index messages_created_idx on public.messages (created_at desc);
create index messages_status_idx on public.messages (status, created_at desc);

create trigger messages_set_updated_at
  before update on public.messages
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- tasks : agenda privé
-- ---------------------------------------------------------------------
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 200),
  date date not null,
  time time,
  tag text not null default 'client' check (tag in ('client', 'rdv', 'portfolio', 'perso')),
  urgent boolean not null default false,
  note text not null default '' check (char_length(note) <= 2000),
  -- Lien facultatif vers un projet ou un message.
  link_type text check (link_type in ('project', 'message')),
  link_id uuid,
  done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_link_complete check ((link_type is null) = (link_id is null))
);
create index tasks_date_idx on public.tasks (date);
create index tasks_open_idx on public.tasks (date) where not done;

create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- settings : une seule ligne de réglages
-- ---------------------------------------------------------------------
create table public.settings (
  id boolean primary key default true check (id),
  email text not null default '' check (char_length(email) <= 254),
  instagram_handle text not null default '' check (char_length(instagram_handle) <= 120),
  instagram_url text not null default '' check (instagram_url = '' or instagram_url ~ '^https://'),
  behance_handle text not null default '' check (char_length(behance_handle) <= 120),
  behance_url text not null default '' check (behance_url = '' or behance_url ~ '^https://'),
  linkedin_handle text not null default '' check (char_length(linkedin_handle) <= 120),
  linkedin_url text not null default '' check (linkedin_url = '' or linkedin_url ~ '^https://'),
  whatsapp text not null default '' check (char_length(whatsapp) <= 40),
  -- Alertes de nouveaux messages (privé).
  notify_enabled boolean not null default true,
  notify_email text not null default '' check (char_length(notify_email) <= 254),
  -- Email de confirmation au client (privé). Variable : {prénom}.
  confirm_enabled boolean not null default true,
  confirm_text text not null default '' check (char_length(confirm_text) <= 5000),
  accent_color text not null default '#00638E' check (accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  seo_title text not null default '' check (char_length(seo_title) <= 120),
  seo_description text not null default '' check (char_length(seo_description) <= 300),
  updated_at timestamptz not null default now()
);

create trigger settings_set_updated_at
  before update on public.settings
  for each row execute function public.set_updated_at();

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.admins enable row level security;
alter table public.media enable row level security;
alter table public.categories enable row level security;
alter table public.projects enable row level security;
alter table public.project_categories enable row level security;
alter table public.project_images enable row level security;
alter table public.site_content enable row level security;
alter table public.messages enable row level security;
alter table public.tasks enable row level security;
alter table public.settings enable row level security;

-- admins : chaque compte connecté peut seulement vérifier sa propre ligne.
create policy admins_select_own on public.admins
  for select to authenticated
  using (user_id = (select auth.uid()));

-- projects : public = publiés et hors corbeille ; admins = tout.
create policy projects_public_read on public.projects
  for select to anon, authenticated
  using (published and deleted_at is null);
create policy projects_admin_all on public.projects
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- project_categories / project_images : visibles si le projet est public.
create policy project_categories_public_read on public.project_categories
  for select to anon, authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = project_categories.project_id and p.published and p.deleted_at is null
  ));
create policy project_categories_admin_all on public.project_categories
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy project_images_public_read on public.project_images
  for select to anon, authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = project_images.project_id and p.published and p.deleted_at is null
  ));
create policy project_images_admin_all on public.project_images
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- categories : visibles si elles ont au moins un projet public.
create policy categories_public_read on public.categories
  for select to anon, authenticated
  using (exists (
    select 1
    from public.project_categories pc
    join public.projects p on p.id = pc.project_id
    where pc.category_id = categories.id and p.published and p.deleted_at is null
  ));
create policy categories_admin_all on public.categories
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- media : visibles si elles servent à un projet public ou aux photos du site.
create policy media_public_read on public.media
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.cover_media_id = media.id and p.published and p.deleted_at is null
    )
    or exists (
      select 1
      from public.project_images pi
      join public.projects p on p.id = pi.project_id
      where pi.media_id = media.id and p.published and p.deleted_at is null
    )
    or exists (
      select 1 from public.site_content sc
      where sc.key = 'photos'
        and media.id::text in (sc.value -> 'home' ->> 'mediaId', sc.value -> 'about' ->> 'mediaId')
    )
  );
create policy media_admin_all on public.media
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- site_content : textes du site, lecture publique.
create policy site_content_public_read on public.site_content
  for select to anon, authenticated
  using (true);
create policy site_content_admin_all on public.site_content
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- messages et tasks : jamais lisibles publiquement, admins seulement.
create policy messages_admin_all on public.messages
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy tasks_admin_all on public.tasks
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- settings : les visiteurs lisent seulement les colonnes publiques (voir GRANT plus bas).
create policy settings_public_read on public.settings
  for select to anon
  using (true);
create policy settings_admin_select on public.settings
  for select to authenticated
  using ((select public.is_admin()));
create policy settings_admin_update on public.settings
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- =====================================================================
-- Droits (GRANT) : le strict nécessaire
-- =====================================================================

-- Visiteurs (anon) : lecture du contenu public uniquement.
grant select on
  public.projects, public.project_categories, public.project_images,
  public.categories, public.media, public.site_content
  to anon;
-- Coordonnées et référencement seulement : jamais l'email d'alerte ni les réglages privés.
grant select (email, instagram_handle, instagram_url, behance_handle, behance_url,
              linkedin_handle, linkedin_url, whatsapp, accent_color, seo_title, seo_description)
  on public.settings to anon;

-- Comptes connectés : les règles RLS ci-dessus réservent tout aux admins.
grant select on public.admins to authenticated;
grant select, insert, update, delete on
  public.projects, public.project_categories, public.project_images,
  public.categories, public.media, public.site_content,
  public.messages, public.tasks
  to authenticated;
grant select, update on public.settings to authenticated;

-- Serveur (clé secrète) : accès complet, côté serveur uniquement.
grant all on
  public.admins, public.projects, public.project_categories, public.project_images,
  public.categories, public.media, public.site_content,
  public.messages, public.tasks, public.settings
  to service_role;

-- Fonctions : personne ne les appelle sans y être autorisé.
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.check_featured_limit() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- =====================================================================
-- Stockage : bucket « media »
-- Lecture publique (adresse directe de chaque image), écriture admins.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760,
        array['image/webp', 'image/jpeg', 'image/png', 'image/avif', 'image/gif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy media_bucket_admin_select on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy media_bucket_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy media_bucket_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy media_bucket_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

-- =====================================================================
-- Corbeille : suppression définitive après 30 jours
-- =====================================================================
-- Fonction utilisable par la tâche planifiée et, en secours, par le dashboard
-- (security invoker : les règles RLS s'appliquent, donc admins seulement).
create function public.purge_trash()
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  removed integer;
begin
  delete from public.projects
  where deleted_at is not null and deleted_at < now() - interval '30 days';
  get diagnostics removed = row_count;
  return removed;
end;
$$;
revoke all on function public.purge_trash() from public, anon;
grant execute on function public.purge_trash() to authenticated, service_role;

-- Tâche planifiée pg_cron, chaque nuit à 3 h 17 (heure UTC).
-- Si pg_cron n'est pas disponible, la migration continue sans erreur
-- et le dashboard appellera purge_trash() à la connexion.
do $$
begin
  create extension if not exists pg_cron with schema pg_catalog;
  perform cron.schedule('portfolio-vider-corbeille', '17 3 * * *', 'select public.purge_trash()');
exception when others then
  raise notice 'pg_cron indisponible (%), la corbeille sera vidée par le dashboard.', sqlerrm;
end;
$$;
