import type { Viewport } from 'next';
import { Urbanist } from 'next/font/google';

/*
 * Mise en page racine, commune au site et au dashboard : police et mode clair / sombre.
 * Les styles sont chargés séparément par (site)/layout.tsx et admin/layout.tsx.
 */

const urbanist = Urbanist({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-urbanist',
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
  ],
};

/* Applique le mode mémorisé avant l'affichage, pour éviter tout flash. */
const MODE_SCRIPT = `try{const m=localStorage.getItem('mode');document.documentElement.dataset.mode=m||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}catch(e){document.documentElement.dataset.mode='dark'}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={urbanist.variable} data-mode="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
