import type { Metadata } from 'next';
import { Words } from '@/components/Roll';
import { PAGES } from '@/content/site';

export const metadata: Metadata = {
  title: 'Mentions légales',
  description: 'Éditrice, hébergement, données personnelles, cookies et propriété intellectuelle du site de Seynabou Mbaye.',
  alternates: { canonical: '/mentions-legales' },
};

export default function LegalPage() {
  const t = PAGES.legal;
  return (
    <section className="wrap ptop legal" style={{ paddingBottom: 100 }}>
      <h1 className="big" style={{ fontSize: 'clamp(40px,6vw,80px)' }}>
        <Words text={t.title} />
      </h1>
      <p className="rv note" style={{ fontSize: 15 }}>
        {t.note}
      </p>
      <div className="rv">
        {t.sections.map((s) => (
          <div key={s.title}>
            <h2>{s.title}</h2>
            {s.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
