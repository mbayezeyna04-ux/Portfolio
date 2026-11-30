import 'server-only';

/*
 * Clé secrète Supabase, côté serveur uniquement (jamais dans le navigateur).
 * Les nouvelles clés (« secret ») et les anciennes (« service_role ») sont acceptées.
 * Elle servira à partir de l'étape 6 (formulaire de contact) : le site public n'en a pas besoin.
 */
export function supabaseSecretKey(): string {
  return (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
}
