-- =====================================================================
-- Administratrices : liste d'emails autorisés
-- Un compte créé (ou déjà existant) avec un email de cette liste est
-- ajouté automatiquement à la table admins.
-- =====================================================================

create table public.admin_allowlist (
  email text primary key check (email = lower(btrim(email)) and email ~ '^\S+@\S+\.\S+$'),
  created_at timestamptz not null default now()
);
comment on table public.admin_allowlist is 'Emails autorisés à devenir administratrices. Jamais lisible publiquement.';

-- RLS activée sans aucune règle : personne ne la lit par l'API, hormis le serveur.
alter table public.admin_allowlist enable row level security;
revoke all on public.admin_allowlist from anon, authenticated;
grant all on public.admin_allowlist to service_role;

-- Nouveau compte (ou email modifié) : ajout à admins si l'email est autorisé.
create function public.grant_admin_from_allowlist()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is not null and exists (
    select 1 from public.admin_allowlist a where a.email = lower(btrim(new.email))
  ) then
    insert into public.admins (user_id) values (new.id)
    on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_grant_admin
  after insert or update of email on auth.users
  for each row execute function public.grant_admin_from_allowlist();

-- Email ajouté à la liste : si le compte existe déjà, il devient admin tout de suite.
create function public.grant_admin_to_existing_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.admins (user_id)
  select u.id from auth.users u where lower(btrim(u.email)) = new.email
  on conflict (user_id) do nothing;
  return new;
end;
$$;

create trigger on_admin_allowlist_insert
  after insert on public.admin_allowlist
  for each row execute function public.grant_admin_to_existing_user();

revoke all on function public.grant_admin_from_allowlist() from public, anon, authenticated;
revoke all on function public.grant_admin_to_existing_user() from public, anon, authenticated;

-- Email autorisé.
insert into public.admin_allowlist (email) values ('mbayezeyna04@gmail.com')
on conflict (email) do nothing;
