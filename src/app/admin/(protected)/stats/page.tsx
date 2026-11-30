import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';
import { StatsView, type Summary } from './StatsView';

export const metadata: Metadata = { title: 'Statistiques' };

/* Statistiques (maquette : 30 derniers jours, vues par semaine, projets les plus vus). Sans cookie ni adresse IP. */
export default async function StatsPage() {
  await requireAdmin();
  const sb = await createSessionClient();
  const [{ data, error }, projects] = await Promise.all([
    sb.rpc('stats_summary', { days: 30 }),
    sb.from('projects').select('slug, title'),
  ]);
  const s = (data ?? { views: 0, visitors: 0, projectViews: 0, messages: 0, top: [], pages: [], weeks: [] }) as Summary;
  const titles = Object.fromEntries((projects.data ?? []).map((p) => [p.slug as string, p.title as string]));
  return <StatsView s={s} titles={titles} error={!!error} />;
}

