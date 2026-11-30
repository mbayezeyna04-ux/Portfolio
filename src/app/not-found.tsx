import type { Metadata } from 'next';
import Link from 'next/link';
import { Roll, Words } from '@/components/Roll';
import { SiteChrome } from '@/components/SiteChrome';
import './globals.css';

export const metadata: Metadata = {
  title: 'Page introuvable | Seynabou Mbaye',
  robots: { index: false },
};

/* Page 404, dans le style du site (avec la navigation et le pied de page). */
export default function NotFound() {
  return (
    <SiteChrome>
      <div className="page">
        <section className="wrap ptop" style={{ paddingBottom: 'clamp(64px,9vw,120px)' }}>
          <h1 className="big" style={{ fontSize: 'clamp(48px,8vw,110px)' }}>
            <Words text="Page introuvable" />
          </h1>
          <p className="rv">Cette page n&apos;existe pas ou a été déplacée.</p>
          <div className="links rv">
            <Link className="btn pri" href="/">
              <Roll>Retour à l&apos;accueil</Roll>
            </Link>
            <Link className="btn sec" href="/realisations">
              <Roll>Voir les projets</Roll>
            </Link>
          </div>
        </section>
      </div>
    </SiteChrome>
  );
}
