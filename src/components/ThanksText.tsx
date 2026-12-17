'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Roll, Words } from './Roll';

type T = { title: string; text: string; recap: string; back: string; works: string };

/* Texte de la page de remerciement : prénom du client et mention du récapitulatif par email. */
function Body({ t, name, recap }: { t: T; name: string; recap: boolean }) {
  return (
    <>
      <h1 className="big thx-title">
        <Words text={name ? `Merci ${name}, ${t.title}` : `Merci, ${t.title}`} />
      </h1>
      <p className="thx-txt rv">
        {t.text}
        {recap ? <> {t.recap}</> : null}
      </p>
      <div className="thx-cta rv">
        <Link className="btn pri" href="/">
          <Roll>{t.back}</Roll>
        </Link>
        <Link className="btn sec" href="/realisations">
          <Roll>{t.works}</Roll>
        </Link>
      </div>
    </>
  );
}

export function ThanksText({ t }: { t: T }) {
  const q = useSearchParams();
  const name = (q.get('p') ?? '').replace(/[^\p{L}\p{M}' -]/gu, '').slice(0, 40);
  return <Body t={t} name={name} recap={q.get('r') === '1'} />;
}

export function ThanksFallback({ t }: { t: T }) {
  return <Body t={t} name="" recap={false} />;
}
