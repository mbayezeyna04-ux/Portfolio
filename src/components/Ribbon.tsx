'use client';

import { useEffect, useRef } from 'react';

/* Ruban animé de l'accueil : cinq tracés en dégradé qui se dessinent et s'effacent en se chevauchant.
   Les tracés évitent le visage et le foulard de la photo. */

const PATHS = [
  'M60 300 C160 360 300 340 350 270 C400 200 370 110 300 120 C220 130 230 250 320 290 C410 330 540 300 600 230',
  'M480 80 L410 300 L560 110 L500 330 L660 130 L610 350 L760 160 L720 380',
  'M1150 230 C1060 220 1020 290 1075 335 C1130 380 1160 420 1135 465 C1110 510 1030 510 985 485',
  'M650 360 C700 320 790 330 800 390 C810 450 730 470 690 440 C650 410 680 350 760 350 C840 350 900 390 960 420',
  'M120 140 C200 60 330 80 330 180 C330 280 180 300 170 220 C160 140 300 120 420 190 C540 260 620 230 700 150',
];
const GRADIENTS: [number, number, number, number][] = [
  [60, 300, 600, 230],
  [480, 80, 720, 380],
  [1150, 230, 985, 485],
  [650, 360, 960, 420],
  [120, 140, 700, 150],
];

export function Ribbon() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const sv = ref.current;
    if (!sv) return;
    const ps = [...sv.querySelectorAll('path')];
    const L = ps.map((p) => p.getTotalLength());
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const setRatio = () => sv.setAttribute('preserveAspectRatio', window.innerWidth <= 760 ? 'xMidYMid meet' : 'xMidYMin meet');
    setRatio();
    window.addEventListener('resize', setRatio);

    const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const cl = (x: number) => Math.max(0, Math.min(1, x));
    const set = (p: SVGPathElement, l: number, s: number, e: number) => {
      const len = Math.max(0, e - s);
      p.style.visibility = len < 1 ? 'hidden' : 'visible';
      p.style.strokeDasharray = `${len} ${l * 2 + 100}`;
      p.style.strokeDashoffset = String(-s);
    };

    if (rm) {
      set(ps[0], L[0], 0, L[0]);
      return () => window.removeEventListener('resize', setRatio);
    }

    const D = 2400;
    let act = [{ i: 0, t0: performance.now() }];
    let raf = 0;
    const fr = (t: number) => {
      if (!document.hidden) {
        if (t - act[act.length - 1].t0 > D * 0.72) act.push({ i: (act[act.length - 1].i + 1) % ps.length, t0: t });
        act = act.filter((a) => {
          const k = (t - a.t0) / D;
          const p = ps[a.i];
          const l = L[a.i];
          if (k > 1) {
            set(p, l, 0, 0);
            return false;
          }
          set(p, l, eio(cl((k - 0.3) / 0.7)) * l, eio(cl(k / 0.62)) * l);
          return true;
        });
      }
      raf = requestAnimationFrame(fr);
    };
    raf = requestAnimationFrame(fr);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', setRatio);
    };
  }, []);

  return (
    <svg className="rib" id="rib" ref={ref} viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        {GRADIENTS.map(([x1, y1, x2, y2], i) => (
          <linearGradient key={i} id={`g${i}`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
            <stop offset="0" stopColor="var(--r3)" />
            <stop offset=".45" stopColor="var(--r1)" />
            <stop offset="1" stopColor="var(--r2)" />
          </linearGradient>
        ))}
      </defs>
      {PATHS.map((d, i) => (
        <path key={i} d={d} stroke={`url(#g${i})`} />
      ))}
    </svg>
  );
}
