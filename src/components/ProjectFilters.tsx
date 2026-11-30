'use client';

import { useRef, useState } from 'react';
import { Roll } from './Roll';

/* Barre de filtres fixe en verre. Elle masque ou affiche les cartes de la grille #g,
   en changeant leurs classes directement, comme la maquette. */
export function ProjectFilters({ filters }: { filters: string[] }) {
  const [active, setActive] = useState(filters[0]);
  const bar = useRef<HTMLDivElement>(null);

  const select = (f: string, btn: HTMLButtonElement) => {
    const g = document.getElementById('g');
    if (!g) return;
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gt = g.getBoundingClientRect().top;
    if (gt < 150) window.scrollTo({ top: window.scrollY + gt - 160, behavior: rm ? 'auto' : 'smooth' });
    btn.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    setActive(f);
    g.querySelectorAll<HTMLElement>('.card').forEach((c, i) => {
      const ok = f === filters[0] || (c.dataset.c ?? '').split('|').includes(f);
      c.classList.remove('in');
      c.classList.toggle('hide', !ok);
      if (ok) setTimeout(() => c.classList.add('in'), 40 + i * 45);
    });
  };

  return (
    <div className="filters glass rv" id="flt" ref={bar} role="group" aria-label="Filtrer les projets">
      {filters.map((f) => (
        <button
          key={f}
          type="button"
          className={f === active ? 'on' : undefined}
          aria-pressed={f === active}
          data-f={f}
          onClick={(e) => select(f, e.currentTarget)}
        >
          <Roll>{f}</Roll>
        </button>
      ))}
    </div>
  );
}
