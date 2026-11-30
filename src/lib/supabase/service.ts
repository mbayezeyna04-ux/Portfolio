import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { fetchWithTimeout, supabaseUrl } from './env';
import { supabaseSecretKey } from './secret';

/**
 * Client serveur avec la clé secrète (contourne les règles RLS).
 * Utilisé uniquement par la route du formulaire de contact, jamais dans le navigateur.
 * Renvoie null si la clé secrète n'est pas configurée.
 */
export function createServiceClient() {
  const url = supabaseUrl();
  const key = supabaseSecretKey();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: fetchWithTimeout },
  });
}
