'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { signOut } from '../actions';
import { AdminIcon } from '../AdminIcon';
import { SECTIONS } from '../sections';

type Photo = { path: string; width: number; height: number };

/* Coquille du dashboard : menu latéral, menu mobile, bascule de mode, voir le site, déconnexion. */
export function Shell({ photo, children }: { photo: Photo; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(true);

  useEffect(() => setDark(document.documentElement.dataset.mode !== 'light'), []);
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

  return (
    <div className="app">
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
            <Link key={s.href} href={s.href} className={pathname === s.href ? 'on' : undefined} aria-current={pathname === s.href ? 'page' : undefined}>
              <AdminIcon name={s.icon} />
              {s.label}
              {s.v2 ? <span className="v2">V2</span> : null}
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
          <form action={signOut} style={{ display: 'contents' }}>
            <button type="submit" className="navbtn">
              <AdminIcon name="out" />
              Se déconnecter
            </button>
          </form>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
