'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon, MoonIcon, SunIcon } from './Icon';
import { Roll } from './Roll';
import { PAGES } from '@/content/site';

const MOBILE_LINKS = [...PAGES.nav, { href: '/contact', label: 'Contact' }];

/* Lien actif : les pages projet comptent comme « Réalisations ». */
const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');

export function Header() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(true);
  const lastY = useRef(0);
  const navRef = useRef<HTMLElement>(null);
  const [cap, setCap] = useState<{ x: number; w: number; i: number } | null>(null);

  /* Capsule du menu : posée sur la page active, elle glisse vers le lien survolé. */
  const placeCap = (el: HTMLElement | null | undefined) => {
    const nav = navRef.current;
    if (!nav || !el) return setCap(null);
    const links = [...nav.querySelectorAll('a')];
    setCap({ x: el.offsetLeft - 14, w: el.offsetWidth + 28, i: links.indexOf(el as HTMLAnchorElement) });
  };
  const capHome = () => placeCap(navRef.current?.querySelector<HTMLElement>('a.on'));

  useEffect(() => {
    capHome();
    const onResize = () => capHome();
    addEventListener('resize', onResize);
    document.fonts?.ready.then(capHome);
    return () => removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const isMobile = () => window.innerWidth <= 860;

  // Mode actuel, appliqué par le script du <head>.
  useEffect(() => {
    setDark(document.documentElement.dataset.mode !== 'light');
  }, []);

  // À chaque changement de page : barre déployée, menu fermé.
  useEffect(() => {
    setCollapsed(false);
    setMenuOpen(false);
  }, [pathname]);

  // Rétractation au défilement vers le bas, déploiement vers le haut.
  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 120 || y < lastY.current - 6) setCollapsed(false);
      else if (y > lastY.current + 6) {
        setCollapsed(true);
        setMenuOpen(false);
      }
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleMode = () => {
    const next = document.documentElement.dataset.mode === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.mode = next;
    try {
      localStorage.setItem('mode', next);
    } catch {}
    setDark(next === 'dark');
  };

  const modeLabel = dark ? 'Passer en mode clair' : 'Passer en mode sombre';

  return (
    <>
      <header>
        <div
          className={`pill glass${collapsed ? ' cl' : ''}`}
          id="pill"
          onClick={(e) => {
            if (!isMobile() && collapsed && !(e.target as HTMLElement).closest('a,button')) setCollapsed(false);
          }}
          onFocus={() => {
            if (!isMobile()) setCollapsed(false);
          }}
        >
          <Link className="brand" href="/">
            Seynabou Mbaye
          </Link>
          <nav id="nav" ref={navRef} aria-label="Navigation principale" onMouseLeave={capHome}>
            <span className={`ncap${cap ? ' show' : ''}`} aria-hidden style={cap ? { transform: `translateX(${cap.x}px)`, width: cap.w } : undefined} />
            {PAGES.nav.map((n, i) => (
              <Link
                key={n.href}
                href={n.href}
                className={[isActive(pathname, n.href) ? 'on' : '', cap?.i === i ? 'hl' : ''].join(' ').trim() || undefined}
                onMouseEnter={(e) => placeCap(e.currentTarget)}
                onFocus={(e) => placeCap(e.currentTarget)}
              >
                <Roll>{n.label}</Roll>
              </Link>
            ))}
          </nav>
          <Link className="pcta" href="/contact">
            <Roll>{PAGES.startProject}</Roll>
          </Link>
          <button className="mode" id="mode" type="button" aria-label={modeLabel} title={modeLabel} onClick={toggleMode}>
            <span className="i-sun"><SunIcon /></span>
            <span className="i-moon"><MoonIcon /></span>
          </button>
          <button
            className="burger"
            id="burger"
            type="button"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
            aria-controls="mnav"
            onClick={(e) => {
              e.stopPropagation();
              if (isMobile()) setMenuOpen((o) => !o);
              else setCollapsed(false);
            }}
          >
            <Icon name={menuOpen ? 'x' : 'menu'} />
          </button>
        </div>
      </header>
      <div className={`mnav glass${menuOpen ? ' open' : ''}`} id="mnav">
        {MOBILE_LINKS.map((n) => (
          <Link key={n.href} href={n.href} className={isActive(pathname, n.href) ? 'on' : undefined} onClick={() => setMenuOpen(false)}>
            {n.label}
          </Link>
        ))}
        <Link className="btn pri" href="/contact" onClick={() => setMenuOpen(false)}>
          {PAGES.startProject}
        </Link>
      </div>
    </>
  );
}
