import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { Head } from './Head';

export const metadata: Metadata = { title: 'Tableau de bord' };

/* Page provisoire : le tableau de bord sera construit à l'étape suivante. */
export default async function DashboardPage() {
  await requireAdmin();
  return (
    <>
      <Head title="Bonjour Seynabou" sub="Voici où en est ton portfolio." />
      <div className="card">
        <h2>Bientôt disponible</h2>
        <p className="sub" style={{ margin: 0 }}>
          Tu es bien connectée. Les écrans du dashboard arrivent à l&apos;étape suivante.
        </p>
      </div>
    </>
  );
}
