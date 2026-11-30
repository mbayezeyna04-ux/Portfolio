import { Cursor } from './Cursor';
import { Footer } from './Footer';
import { Header } from './Header';
import { Reveal } from './Reveal';
import { getSettings } from '@/lib/content';

/* Habillage commun des pages publiques : navigation, pied de page, curseur, apparitions. */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <Header />
      <main id="app">{children}</main>
      <Footer socials={settings.socials} />
      <Reveal />
      <Cursor />
    </>
  );
}
