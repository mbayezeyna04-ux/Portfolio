'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

/* Curseur personnalisé, sur ordinateur uniquement (souris précise). */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) setEnabled(true);
  }, []);

  useEffect(() => {
    const cu = ref.current;
    if (!enabled || !cu) return;
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.add('cur-on');
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0, t: ReturnType<typeof setTimeout> | undefined;

    const onMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      cu.classList.add('on');
      const el = e.target as Element;
      if (!el.closest) return;
      const inp = el.closest('input,textarea,select');
      const cd = el.closest('.card,.pc');
      const lk = el.closest('a,button,label,summary');
      cu.classList.toggle('in', !!inp);
      cu.classList.toggle('cd', !inp && !!cd);
      cu.classList.toggle('lk', !inp && !cd && !!lk);
    };
    const onLeave = () => cu.classList.remove('on');
    const onDown = () => {
      cu.classList.add('dn');
      clearTimeout(t);
      t = setTimeout(() => cu.classList.remove('dn'), 160);
    };
    const loop = () => {
      const k = rm ? 1 : 0.28;
      cx += (x - cx) * k;
      cy += (y - cy) * k;
      cu.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('mousedown', onDown);
    loop();
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      cancelAnimationFrame(raf);
      clearTimeout(t);
      document.documentElement.classList.remove('cur-on');
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div className="cur" ref={ref} aria-hidden="true">
      <span>
        Voir le projet <Icon name="aur" />
      </span>
    </div>
  );
}
