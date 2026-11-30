import type { Metadata, Viewport } from 'next';
import { Urbanist } from 'next/font/google';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Cursor } from '@/components/Cursor';
import { Reveal } from '@/components/Reveal';
import { getSettings } from '@/content/site';
import { SITE_URL } from '@/lib/site-url';
import './globals.css';

const urbanist = Urbanist({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-urbanist',
});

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

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
  ],
};

/* Applique le mode mémorisé avant l'affichage, pour éviter tout flash. */
const MODE_SCRIPT = `try{const m=localStorage.getItem('mode');document.documentElement.dataset.mode=m||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}catch(e){document.documentElement.dataset.mode='dark'}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <html lang="fr" className={urbanist.variable} data-mode="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
      <body>
        <Header />
        <main id="app">{children}</main>
        <Footer socials={settings.socials} />
        <Reveal />
        <Cursor />
      </body>
    </html>
  );
}
