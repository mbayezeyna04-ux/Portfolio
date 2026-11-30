import type { Metadata } from 'next';
import './admin.css';

/* Toujours rendu à la demande : chaque page vérifie la session de l'administratrice. */
export const dynamic = 'force-dynamic';

/* Dashboard : jamais indexé par les moteurs de recherche. */
export const metadata: Metadata = {
  title: { default: 'Dashboard | Seynabou Mbaye', template: '%s | Dashboard' },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
