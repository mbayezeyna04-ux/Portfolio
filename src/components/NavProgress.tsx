'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

/*
 * Fine barre de progression en haut de l'écran dès qu'on clique sur un lien du site :
 * le visiteur voit tout de suite que son clic est pris en compte, même si la page met un instant à venir.
 */
export function NavProgress() {
  const pathname = usePathname();
  const [state, setState] = useState<'idle' | 'run' | 'done'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const running = useRef(false);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest('a');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      clearTimeout(timer.current);
      running.current = true;
      setState('run');
    };
    addEventListener('click', onClick, true);
    return () => removeEventListener('click', onClick, true);
  }, []);

  useEffect(() => {
    if (!running.current) return;
    running.current = false;
    setState('done');
    timer.current = setTimeout(() => setState('idle'), 450);
  }, [pathname]);

  return <div className={`navp ${state}`} aria-hidden />;
}
