import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { SECTIONS } from '../../sections';
import { Head } from '../Head';

type Props = { params: Promise<{ section: string }> };

const find = (slug: string) => SECTIONS.find((s) => s.slug && s.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = find((await params).section);
  return { title: s?.label ?? 'Dashboard' };
}

/* Écrans pas encore construits : « Bientôt disponible ». */
export default async function SectionPage({ params }: Props) {
  await requireAdmin();
  const s = find((await params).section);
  if (!s) notFound();
  return (
    <>
      <Head title={s.label} />
      <div className="card">
        <h2>Bientôt disponible</h2>
        <p className="sub" style={{ margin: 0 }}>
          {s.v2 ? 'Cet écran arrivera dans une prochaine version.' : 'Cet écran arrive à une prochaine étape.'}
        </p>
      </div>
    </>
  );
}
