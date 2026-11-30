'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/* Apparitions au défilement : ajoute la classe .in aux éléments .rv visibles. */
export function Reveal() {
  const pathname = usePathname();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    const raf = requestAnimationFrame(() => {
      document.querySelectorAll('#app .rv:not(.in)').forEach((el) => io.observe(el));
    });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [pathname]);

  return null;
}
