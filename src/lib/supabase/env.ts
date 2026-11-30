/*
 * Variables Supabase publiques (lisibles par le navigateur, sans danger).
 * Les nouvelles clés (« publishable ») et les anciennes (« anon ») sont acceptées.
 */

export function supabaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim().replace(/\/$/, '');
}

export function supabasePublicKey(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
}

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl() && supabasePublicKey());
}

/** Adresse publique d'un fichier du bucket « media ». */
export function storagePublicUrl(path: string): string {
  return `${supabaseUrl()}/storage/v1/object/public/media/${path.split('/').map(encodeURIComponent).join('/')}`;
}

/** Requêtes vers Supabase limitées à 8 secondes, pour qu'un build ne reste jamais bloqué. */
export const fetchWithTimeout: typeof fetch = (input, init) =>
  fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(8000) });
