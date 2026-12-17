'use client';

import Image from 'next/image';
import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Media } from '@/content/site';
import { slugify } from '@/lib/format';
import { Icon } from './Icon';
import { Roll } from './Roll';

export type Folder = { name: string; count: number; covers: Media[] };

/* Page Réalisations en dossiers. Au départ, seuls les dossiers sont visibles.
   Un clic ouvre le dossier : les dossiers laissent la place aux projets de la catégorie,
   avec une barre en verre pour revenir aux dossiers ou changer de catégorie.
   L'adresse suit le dossier ouvert (?categorie=...), le bouton retour le referme. */
export function ProjectFolders({ folders }: { folders: Folder[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  /* Sur téléphone, la catégorie ouverte est ramenée au centre de la barre. */
  useEffect(() => {
    const b = bar.current;
    const on = b?.querySelector<HTMLElement>('.on');
    const backBtn = b?.querySelector<HTMLElement>('.fback');
    /* La catégorie ouverte vient juste après le bouton « Dossiers », qui reste visible à gauche. */
    if (b && on) b.scrollLeft = on.offsetLeft - (backBtn ? backBtn.offsetLeft + backBtn.offsetWidth + 6 : 0);
  }, [open]);

  const show = useCallback(
    (f: string | null) => {
      const g = document.getElementById('g');
      if (!g) return;
      setOpen(f);
      g.classList.toggle('gone', f === null);
      g.classList.toggle('infold', f !== null);
      if (f === null) return;
      g.querySelectorAll<HTMLElement>('.card').forEach((c, i) => {
        const ok = (c.dataset.c ?? '').split('|').includes(f);
        c.classList.remove('in');
        c.classList.toggle('hide', !ok);
        if (ok) setTimeout(() => c.classList.add('in'), 40 + i * 35);
      });
    },
    [],
  );

  /* Dossier indiqué dans l'adresse (lien partagé, bouton retour). */
  useEffect(() => {
    const fromUrl = () => {
      const s = new URLSearchParams(location.search).get('categorie');
      show(folders.find((f) => slugify(f.name) === s)?.name ?? null);
    };
    fromUrl();
    addEventListener('popstate', fromUrl);
    return () => removeEventListener('popstate', fromUrl);
  }, [folders, show]);

  const go = (f: string | null) => {
    const url = f === null ? location.pathname : `${location.pathname}?categorie=${slugify(f)}`;
    if (f !== null && open === null) history.pushState(null, '', url);
    else history.replaceState(null, '', url);
    show(f);
    const y = (document.getElementById('g')?.parentElement?.getBoundingClientRect().top ?? 0) + scrollY - 100;
    if (scrollY > y) scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  /* Petite animation d'ouverture (voile qui s'abaisse, feuilles qui s'envolent), puis les projets. */
  const openFolder = (f: string) => {
    if (opening) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return go(f);
    setOpening(f);
    setTimeout(() => {
      setOpening(null);
      go(f);
    }, 320);
  };

  const back = () => go(null);

  return (
    <>
      {open === null ? (
        <div className={`folds${opening ? ' opening' : ''}`} role="list" aria-label="Catégories de projets" style={{ '--n': folders.length } as React.CSSProperties}>
          {folders.map((f, n) => (
            <button key={f.name} type="button" role="listitem" className={`fold${f.name === opening ? ' go' : ''}`} style={{ animationDelay: `${n * 70}ms` }} onClick={() => openFolder(f.name)} aria-label={`Ouvrir le dossier ${f.name}, ${f.count} ${f.count > 1 ? 'projets' : 'projet'}`}>
              <span className="fold-back" aria-hidden />
              <span className="fold-docs" aria-hidden>
                {f.covers.map((c, i) => (
                  <span key={c.path + i} className={`doc d${i}`}>
                    <Image src={c.path} alt="" width={c.width} height={c.height} sizes="200px" />
                  </span>
                ))}
              </span>
              <span className="fold-front" aria-hidden>
                <span className="fold-ic">
                  <Icon name="aur" />
                </span>
                <b>{f.name}</b>
                <small>
                  {f.count} {f.count > 1 ? 'projets' : 'projet'}
                </small>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="filters glass fopen" ref={bar} role="group" aria-label="Changer de catégorie">
          <button type="button" className="fback" onClick={back} aria-label="Tout : revenir aux dossiers">
            <span className="fback-ic" aria-hidden>
              <Icon name="grid" />
            </span>
            <Roll>Tout</Roll>
          </button>
          {folders.map((x) => x.name).map((f) => (
            <button key={f} type="button" className={f === open ? 'on' : undefined} aria-pressed={f === open} onClick={() => go(f)}>
              <Roll>{f}</Roll>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
