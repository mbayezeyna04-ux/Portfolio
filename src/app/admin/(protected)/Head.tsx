'use client';

import { AdminIcon } from '../AdminIcon';

/* En-tête d'une page du dashboard, avec le bouton menu sur mobile (maquette : head()). */
export function Head({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="top">
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <button className="btn burger" type="button" aria-label="Menu" aria-controls="side" onClick={() => window.dispatchEvent(new Event('admin:menu'))}>
          <AdminIcon name="menu" />
        </button>
        <div>
          <h1>{title}</h1>
          {sub ? <p className="sub">{sub}</p> : null}
        </div>
      </div>
      {children ? <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{children}</div> : null}
    </div>
  );
}
