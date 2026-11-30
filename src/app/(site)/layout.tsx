import type { Metadata } from 'next';
import { SiteChrome } from '@/components/SiteChrome';
import { getSettings } from '@/lib/content';
import { SITE_URL } from '@/lib/site-url';
import '../globals.css';

/*
 * Pages statiques, remises à jour immédiatement après chaque enregistrement
 * dans le dashboard (revalidation à la demande, voir src/lib/revalidate.ts).
 * Par sécurité, elles sont aussi relues au plus tard toutes les heures.
 */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: s.seoTitle, template: '%s | Seynabou Mbaye' },
    description: s.seoDescription,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      siteName: 'Seynabou Mbaye',
      title: s.seoTitle,
      description: "Votre marque n'a qu'un regard pour convaincre. Je fais en sorte qu'il compte.",
      images: [{ url: '/images/og.jpg', width: 1200, height: 630, alt: 'Seynabou Mbaye, Graphiste | Brand Identity Designer' }],
    },
    twitter: { card: 'summary_large_image' },
  };
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
