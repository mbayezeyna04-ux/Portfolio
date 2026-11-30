'use client';

import { useEffect, useRef } from 'react';
import { Icon } from './Icon';
import type { ProcessStep } from '@/content/site';

/* Cartes empilées du process : chaque carte recouverte rétrécit et s'assombrit. */
export function ProcessStack({ steps }: { steps: ProcessStep[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stack = ref.current;
    if (!stack || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = [...stack.querySelectorAll<HTMLElement>('.scard')];
    const update = () => {
      const tops = cards.map((c) => c.getBoundingClientRect().top);
      cards.forEach((c, i) => {
        let n = 0;
        for (let j = i + 1; j < cards.length; j++) {
          const d = tops[j] - tops[i];
          if (d < c.offsetHeight) n += Math.min(1, 1 - (d - 14 * (j - i)) / c.offsetHeight);
        }
        c.style.transform = n > 0 ? `scale(${(1 - Math.min(n, 4) * 0.035).toFixed(3)})` : '';
        c.style.filter = n > 0 ? `brightness(${(1 - Math.min(n, 4) * 0.08).toFixed(3)})` : '';
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div className="stack" id="stack" ref={ref}>
      {steps.map((s, i) => (
        <article className="scard" key={i} style={{ top: `calc(var(--st,110px) + ${i * 14}px)` }}>
          <div className="top">
            <span className="chip">{String(i + 1).padStart(2, '0')}</span>
            <Icon name={s.icon} />
          </div>
          <h3>{s.title}</h3>
          <p>{s.text}</p>
        </article>
      ))}
    </div>
  );
}
