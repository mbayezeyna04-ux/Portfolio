import { Cursor } from './Cursor';
import { Footer } from './Footer';
import { Header } from './Header';
import { NavProgress } from './NavProgress';
import { PageView } from './PageView';
import { Reveal } from './Reveal';
import { getSettings } from '@/lib/content';

/*
 * Couleur d'accent des Paramètres. Avec l'azur d'origine, rien n'est ajouté :
 * le site reste exactement celui de la maquette. Sinon, les nuances sont recalculées
 * pour rester lisibles en mode clair et en mode sombre.
 */
function AccentStyle({ color }: { color: string }) {
  if (!/^#[0-9A-Fa-f]{6}$/.test(color) || color.toUpperCase() === '#00638E') return null;
  const css =
    `:root{--acc:${color};--acch:color-mix(in srgb,${color} 72%,#000);--r1:${color};` +
    `--acct:color-mix(in srgb,${color} 30%,#fff);--chip:color-mix(in srgb,${color} 30%,#fff);--chipt:color-mix(in srgb,${color} 55%,#000)}` +
    `html[data-mode=light]{--acct:${color};--beam:${color};--chip:${color};--chipt:#fff}`;
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}

/* Habillage commun des pages publiques : navigation, pied de page, curseur, apparitions. */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <AccentStyle color={settings.accentColor} />
      <NavProgress />
      <Header />
      <main id="app">{children}</main>
      <Footer socials={settings.socials.filter((s) => s.handle || s.url)} />
      <Reveal />
      <Cursor />
      <PageView />
    </>
  );
}
