'use client';

import type { Tool } from '@/content/site';

/* Tuiles d'outils qui se retournent au survol ou au clic.
   La classe est changée directement, pour ne pas effacer la classe .in de l'apparition. */
export function Tools({ tools }: { tools: Tool[] }) {
  return (
    <div className="tools">
      {tools.map((t) => (
        <button
          key={t.abbr}
          type="button"
          className="tool rv"
          aria-label={`${t.name} : ${t.use}`}
          onClick={(e) => e.currentTarget.classList.toggle('flip')}
        >
          <div>
            <div className="f">
              <b>{t.abbr}</b>
              <span>{t.name}</span>
            </div>
            <div className="b">
              <span>{t.name}</span>
              <b>{t.use}</b>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
