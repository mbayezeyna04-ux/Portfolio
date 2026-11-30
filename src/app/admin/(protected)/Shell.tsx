'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { signOut } from '../actions';
import { AdminIcon } from '../AdminIcon';
import { SECTIONS } from '../sections';
import { UIProvider, useUI } from './ui';

type Photo = { path: string; width: number; height: number };
type Badges = { messages: number; late: number };

/* Coquille du dashboard : menu latéral, menu mobile, bascule de mode, voir le site, déconnexion. */
export function Shell(props: { photo: Photo; accent: string; badges: Badges; children: React.ReactNode }) {
  return (
    <UIProvider>
      <ShellInner {...props} />
    </UIProvider>
  );
}

function ShellInner({ photo, accent, badges, children }: { photo: Photo; accent: string; badges: Badges; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { leave } = useUI();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(true);

  useEffect(() => setDark(document.documentElement.dataset.mode !== 'light'), []);
  // Tes propres visites du site, depuis ce navigateur, ne comptent pas dans les statistiques.
  useEffect(() => {
    try {
      localStorage.setItem('sm-no-stats', '1');
    } catch {}
  }, []);
  // Couleur d'accent des Paramètres, aussi pour les toasts et les fenêtres.
  useEffect(() => {
    document.documentElement.style.setProperty('--blue', accent);
  }, [accent]);
  useEffect(() => setOpen(false), [pathname]);
  // Le bouton menu (mobile) est dans l'en-tête de chaque page : voir Head.tsx.
  useEffect(() => {
    const toggle = () => setOpen((o) => !o);
    window.addEventListener('admin:menu', toggle);
    return () => window.removeEventListener('admin:menu', toggle);
  }, []);

  const toggleMode = () => {
    const next = document.documentElement.dataset.mode === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.mode = next;
    try {
      localStorage.setItem('mode', next);
    } catch {}
    setDark(next === 'dark');
  };

  const isOn = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(href + '/'));

  return (
    <div className="app" style={{ '--blue': accent } as React.CSSProperties}>
      <aside id="side" className={open ? 'open' : undefined}>
        <div className="me">
          <Image src={photo.path} alt="" width={photo.width} height={photo.height} sizes="38px" />
          <div>
            <b>Seynabou Mbaye</b>
            <span>Administratrice</span>
          </div>
        </div>
        <nav aria-label="Menu du dashboard" style={{ display: 'contents' }}>
          {SECTIONS.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className={isOn(s.href) ? 'on' : undefined}
              aria-current={isOn(s.href) ? 'page' : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                leave(() => router.push(s.href));
              }}
            >
              <AdminIcon name={s.icon} />
              {s.label}
              {s.slug === 'messages' && badges.messages ? (
                <span className="n" title="Nouveaux messages">
                  {badges.messages}
                </span>
              ) : s.slug === 'agenda' && badges.late ? (
                <span className="n" title="Tâches en retard">
                  {badges.late}
                </span>
              ) : s.v2 ? (
                <span className="v2">V2</span>
              ) : null}
            </Link>
          ))}
        </nav>
        <div className="bot">
          <button type="button" className="navbtn" onClick={toggleMode}>
            <AdminIcon name={dark ? 'sun' : 'moon'} />
            {dark ? 'Mode clair' : 'Mode sombre'}
          </button>
          <a href="/" target="_blank" rel="noopener">
            <AdminIcon name="ext" />
            Voir mon site
          </a>
          <button type="button" className="navbtn" onClick={() => leave(() => void signOut())}>
            <AdminIcon name="out" />
            Se déconnecter
          </button>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
