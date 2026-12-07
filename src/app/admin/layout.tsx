import type { Metadata } from 'next';
import './admin.css';

/* Toujours rendu à la demande : chaque page vérifie la session de l'administratrice. */
export const dynamic = 'force-dynamic';

/* Dashboard : jamais indexé par les moteurs de recherche. */
export const metadata: Metadata = {
  title: { default: 'Dashboard | Seynabou Mbaye', template: '%s | Dashboard' },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  // Application installable (écran d'accueil du téléphone, Dock ou barre des tâches de l'ordinateur).
  manifest: '/admin.webmanifest',
  applicationName: 'Dashboard',
  appleWebApp: { capable: true, title: 'Dashboard', statusBarStyle: 'default' },
  icons: {
    icon: [{ url: '/icons/admin-192.png', sizes: '192x192', type: 'image/png' }],
    apple: [{ url: '/icons/admin-apple-180.png', sizes: '180x180' }],
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
