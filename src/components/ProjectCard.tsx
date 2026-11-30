import Image from 'next/image';
import Link from 'next/link';
import type { Project } from '@/content/site';

export const categoriesLabel = (p: Project) => p.categories.join(' · ');

/* Carte de la grille Réalisations. */
export function ProjectCard({ p }: { p: Project }) {
  return (
    <Link className="card rv" data-c={p.categories.join('|')} href={`/realisations/${p.slug}`}>
      <div className="im">
        <Image src={p.cover.path} alt={p.cover.alt} width={p.cover.width} height={p.cover.height} sizes="(max-width:760px) 92vw, 600px" />
      </div>
      <div className="meta">
        <b>{p.title}</b>
        <span>{categoriesLabel(p)}</span>
      </div>
    </Link>
  );
}

/* Carte du bandeau « Projets phares ». La copie sert à boucler le défilement et reste invisible aux lecteurs d'écran. */
export function BeltCard({ p, copy = false }: { p: Project; copy?: boolean }) {
  return (
    <Link className="pc" href={`/realisations/${p.slug}`} aria-hidden={copy || undefined} tabIndex={copy ? -1 : undefined}>
      <div className="im">
        <Image src={p.cover.path} alt={copy ? '' : p.cover.alt} width={p.cover.width} height={p.cover.height} sizes="(max-width:860px) 260px, 430px" />
      </div>
      <div className="meta">
        <b>{p.title}</b>
        <span>{categoriesLabel(p)}</span>
      </div>
    </Link>
  );
}
