'use client';

import { useEffect, useRef } from 'react';

/* Texte de présentation dont les mots s'allument au défilement. */
export function AboutWords({ paragraphs }: { paragraphs: string[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wd = ref.current;
    if (!wd) return;
    const words = [...wd.querySelectorAll('span')];
    const update = () => {
      const r = wd.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (window.innerHeight * 0.85 - r.top) / (r.height + window.innerHeight * 0.25)));
      const n = Math.round(p * words.length);
      words.forEach((x, i) => x.classList.toggle('lit', i < n));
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
    <div id="wd" ref={ref}>
      {paragraphs.map((t, i) => {
        const words = t.split(' ');
        return (
          <p className="wd" key={i}>
            {words.map((x, j) => (
              <span key={j}>
                {x}
                {j < words.length - 1 ? ' ' : ''}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
