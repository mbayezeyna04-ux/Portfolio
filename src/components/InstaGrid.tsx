'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Media } from '@/content/site';
import { Icon } from './Icon';

/* Projets Social Media : les visuels en grille façon profil Instagram (3 colonnes, carrés),
   avec une visionneuse plein écran au clic (flèches, clavier, glisser sur téléphone). */
export function InstaGrid({ images }: { images: Media[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);
  const n = images.length;

  const go = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + n) % n)), [n]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      removeEventListener('keydown', onKey);
    };
  }, [open, go]);

  const cur = open === null ? null : images[open];

  return (
    <div className="ig rv">
      <div className="ig-grid">
        {images.map((g, i) => (
          <button key={g.path + i} type="button" className="ig-post" onClick={() => setOpen(i)} aria-label={`Agrandir la publication ${i + 1} sur ${n}`}>
            <Image src={g.path} alt={g.alt} width={g.width} height={g.height} sizes="(max-width:760px) 33vw, 310px" />
            <span className="ig-zoom" aria-hidden>
              <Icon name="max" />
            </span>
          </button>
        ))}
      </div>

      {cur
        ? createPortal(
        <div
          className="ig-lb"
          role="dialog"
          aria-modal="true"
          aria-label={`Publication ${open! + 1} sur ${n}`}
          onClick={(e) => e.target === e.currentTarget && setOpen(null)}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <figure key={cur.path}>
            <Image src={cur.path} alt={cur.alt} width={cur.width} height={cur.height} sizes="(max-width:760px) 94vw, 80vh" />
          </figure>
          <span className="ig-count">
            {open! + 1} / {n}
          </span>
          <button type="button" className="ig-btn ig-x" onClick={() => setOpen(null)} aria-label="Fermer" autoFocus>
            <Icon name="x" />
          </button>
          {n > 1 ? (
            <>
              <button type="button" className="ig-btn ig-prev" onClick={() => go(-1)} aria-label="Publication précédente">
                <Icon name="chl" />
              </button>
              <button type="button" className="ig-btn ig-next" onClick={() => go(1)} aria-label="Publication suivante">
                <Icon name="chr" />
              </button>
            </>
          ) : null}
        </div>,
            document.body,
          )
        : null}
    </div>
  );
}
