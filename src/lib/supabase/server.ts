import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { fetchWithTimeout, isSupabaseConfigured, supabasePublicKey, supabaseUrl } from './env';

/**
 * Client pour le contenu public du site : sans session ni cookie,
 * donc les pages restent statiques et sont mises à jour par revalidation.
 * Renvoie null si Supabase n'est pas configuré.
 */
export function createPublicClient() {
  if (!isSupabaseConfigured()) return null;
  return createServerClient(supabaseUrl(), supabasePublicKey(), {
    cookies: { getAll: () => [], setAll: () => {} },
    global: { fetch: fetchWithTimeout },
  });
}

/** Client lié à la session de l'administratrice (cookies), pour le dashboard. */
export async function createSessionClient() {
  const store = await cookies();
  return createServerClient(supabaseUrl(), supabasePublicKey(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Appel depuis une page (lecture seule) : le proxy rafraîchit déjà la session.
        }
      },
    },
    global: { fetch: fetchWithTimeout },
  });
}
