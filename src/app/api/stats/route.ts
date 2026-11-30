import { createHmac } from 'node:crypto';
import { type NextRequest } from 'next/server';
import { supabaseSecretKey } from '@/lib/supabase/secret';
import { createServiceClient } from '@/lib/supabase/service';

/*
 * Compteur de pages vues du site public (écran Statistiques du dashboard).
 * Pas de cookie, pas d'adresse IP enregistrée : chaque visiteur reçoit une empreinte
 * qui change tous les jours. Les robots et les pages inconnues sont ignorés.
 * Répond toujours 204 (rien à afficher, rien à révéler).
 */

export const dynamic = 'force-dynamic';

const PAGE = /^\/(?:realisations(?:\/([a-z0-9]+(?:-[a-z0-9]+)*))?|a-propos|contact|mentions-legales)?$/;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|monitor|curl|wget|python|axios|node-fetch/i;
const done = () => new Response(null, { status: 204 });

export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get('user-agent') ?? '';
    if (!ua || BOT.test(ua)) return done();
    const { path } = (await req.json().catch(() => ({}))) as { path?: unknown };
    const p = typeof path === 'string' ? path.slice(0, 200) : '';
    const match = PAGE.exec(p);
    if (!match) return done();

    const sb = createServiceClient();
    if (!sb) return done();

    // Page projet : seulement si le projet existe et est publié (sinon c'est une page introuvable).
    const slug = match[1] ?? null;
    if (slug) {
      const { data } = await sb.from('projects').select('id').eq('slug', slug).eq('published', true).is('deleted_at', null).maybeSingle();
      if (!data) return done();
    }

    const ip = req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '';
    const dayKey = new Date().toISOString().slice(0, 10);
    const visitor = createHmac('sha256', supabaseSecretKey() || 'portfolio').update(`${dayKey}|${ip}|${ua}`).digest('hex').slice(0, 32);

    await sb.from('page_views').insert({ path: p || '/', project_slug: slug, visitor });
    // De temps en temps, on efface les visites de plus de 13 mois.
    if (Math.random() < 0.01) await sb.from('page_views').delete().lt('created_at', new Date(Date.now() - 400 * 86400000).toISOString());
  } catch {
    // Une statistique perdue n'a aucune importance : on ne gêne jamais le visiteur.
  }
  return done();
}
