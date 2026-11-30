'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/*
 * Signale chaque page vue au compteur du site (/api/stats), sans cookie.
 * Rien n'est compté dans le navigateur où Seynabou utilise son dashboard.
 */
export function PageView() {
  const pathname = usePathname();
  useEffect(() => {
    try {
      if (localStorage.getItem('sm-no-stats') === '1') return;
    } catch {}
    const body = JSON.stringify({ path: pathname });
    try {
      if (navigator.sendBeacon?.('/api/stats', new Blob([body], { type: 'application/json' }))) return;
    } catch {}
    void fetch('/api/stats', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {});
  }, [pathname]);
  return null;
}
