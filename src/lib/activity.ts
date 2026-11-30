import 'server-only';
import type { createSessionClient } from './supabase/server';

type Sb = Awaited<ReturnType<typeof createSessionClient>>;

/** Ajoute une ligne au journal « Dernières modifications » (sans jamais bloquer l'action). */
export async function logActivity(sb: Sb, text: string) {
  try {
    await sb.from('activity_log').insert({ text: text.slice(0, 300) });
  } catch {
    // Le journal est un confort : une erreur ici ne doit pas faire échouer l'enregistrement.
  }
}
