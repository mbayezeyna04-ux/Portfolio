import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { Roll, Words } from '@/components/Roll';
import { PAGES } from '@/content/site';

export const metadata: Metadata = {
  title: 'Demande reçue',
  robots: { index: false, follow: false },
};

/* Page affichée après l'envoi du formulaire « Démarrer un projet ». */
export default function MerciPage() {
  const t = PAGES.thanks;
  return (
    <section className="wrap ptop halo thanks">
      <h1 className="big thx-title">
        <Words text={t.title} />
      </h1>
      <p className="thx-txt rv">{t.text}</p>
      <Link className="thx-btn rv" href="/">
        <Roll>{t.back}</Roll>
        <Icon name="arr" />
      </Link>
    </section>
  );
}
