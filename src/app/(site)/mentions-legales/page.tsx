import type { Metadata } from 'next';
import { Words } from '@/components/Roll';
import { PAGES } from '@/content/site';
import { getLegal } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Mentions légales',
  description: 'Éditrice, hébergement, données personnelles, cookies et propriété intellectuelle du site de Seynabou Mbaye.',
  alternates: { canonical: '/mentions-legales' },
};

/* Mentions légales, modifiables dans le dashboard (Contenu du site, onglet Mentions légales). */
export default async function LegalPage() {
  const legal = await getLegal();
  return (
    <section className="wrap ptop legal" style={{ paddingBottom: 100 }}>
      <h1 className="big" style={{ fontSize: 'clamp(40px,6vw,80px)' }}>
        <Words text={legal.title} />
      </h1>
      {/* Mention affichée tant que la case « J'ai vérifié » n'est pas cochée dans le dashboard. */}
      {legal.verified ? null : (
        <p className="rv note" style={{ fontSize: 15 }}>
          {PAGES.legal.note}
        </p>
      )}
      <div className="rv">
        {legal.sections.map((s, i) => (
          <div key={i}>
            <h2>{s.title}</h2>
            {s.paragraphs.map((p, j) => (
              <p key={j}>{p}</p>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
