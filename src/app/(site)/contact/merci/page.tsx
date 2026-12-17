import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ThanksFallback, ThanksText } from '@/components/ThanksText';
import { PAGES } from '@/content/site';

export const metadata: Metadata = {
  title: 'Brief bien reçu',
  robots: { index: false, follow: false },
};

/* Page affichée après l'envoi du formulaire « Démarrer un projet ». */
export default function MerciPage() {
  const t = PAGES.thanks;
  return (
    <section className="wrap ptop halo thanks">
      <Suspense fallback={<ThanksFallback t={t} />}>
        <ThanksText t={t} />
      </Suspense>
    </section>
  );
}
