-- =====================================================================
-- Formulaire de contact : limitation des envois répétés.
-- Chaque tentative est notée avec une empreinte de l'adresse IP
-- (jamais l'adresse elle-même). Les lignes de plus d'un jour sont effacées
-- par le serveur à chaque envoi.
-- Accès réservé au serveur (clé secrète) : aucun droit pour anon ni authenticated.
-- =====================================================================

create table public.contact_attempts (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null check (char_length(ip_hash) between 16 and 128),
  created_at timestamptz not null default now()
);
comment on table public.contact_attempts is 'Envois du formulaire de contact, pour limiter les abus. Empreinte de l''IP seulement.';

create index contact_attempts_ip_idx on public.contact_attempts (ip_hash, created_at desc);
create index contact_attempts_created_idx on public.contact_attempts (created_at);

alter table public.contact_attempts enable row level security;
revoke all on public.contact_attempts from anon, authenticated;
grant all on public.contact_attempts to service_role;
