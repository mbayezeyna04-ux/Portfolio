import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { InstaGrid } from '@/components/InstaGrid';
import { categoriesLabel } from '@/components/ProjectCard';
import { Roll, Words } from '@/components/Roll';
import { PAGES } from '@/content/site';
import { getProject, getProjects } from '@/lib/content';

type Props = { params: Promise<{ slug: string }> };

/* Anciennes adresses de projets (avant le nettoyage du 18 décembre 2026) : on renvoie vers la nouvelle. */
const OLD_SLUGS: Record<string, string> = {
  'gkow-spa': 'glow-spa',
  'maison-afrik-2': 'maison-afrik',
  'obsidian-2': 'obsidian',
  'ocea-2': 'ocea',
  'studio-horizon-3': 'studio-horizon',
  'clarvya-2': 'clarvya',
  jmbhvghyf: 'zeynaaa',
};

// Les projets ajoutés plus tard dans le dashboard ont aussi leur page.
export const dynamicParams = true;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: `${p.context} ${p.work}`,
    alternates: { canonical: `/realisations/${p.slug}` },
    openGraph: { title: `${p.title} | Seynabou Mbaye`, images: [{ url: p.cover.path, width: p.cover.width, height: p.cover.height, alt: p.cover.alt }] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const [p, all] = await Promise.all([getProject(slug), getProjects()]);
  if (!p) {
    const to = OLD_SLUGS[slug];
    if (to && all.some((x) => x.slug === to)) permanentRedirect(`/realisations/${to}`);
    notFound();
  }
  const next = all[(all.findIndex((x) => x.slug === p.slug) + 1) % all.length];
  const t = PAGES.project;
  /* Les projets Social Media s'affichent en grille façon Instagram. */
  const social = p.categories.some((c) => c.toLowerCase().includes('social'));

  return (
    <section className="wrap ptop" style={{ paddingBottom: 90 }}>
      <Link className="lk" href="/realisations">
        <Roll>{t.back}</Roll>
      </Link>
      <h1 className="big" style={{ fontSize: 'clamp(48px,8vw,110px)', marginTop: 26 }}>
        <Words text={p.title} />
      </h1>
      <div className={`pj-cover${p.cover.height >= p.cover.width * 0.9 ? ' tall' : ''}`} style={{ marginTop: 40 }}>
        <Image src={p.cover.path} alt={p.cover.alt} width={p.cover.width} height={p.cover.height} priority sizes="(max-width:1240px) 92vw, 1150px" />
      </div>
      <div className="pj-meta rv">
        <div>
          <span>{t.category}</span>
          <b>{categoriesLabel(p)}</b>
        </div>
        <div>
          <span>{t.date}</span>
          <b>{p.date}</b>
        </div>
        <div>
          <span>{t.madeBy}</span>
          <b>{t.madeByName}</b>
        </div>
      </div>
      {p.agencyCredit ? <p className="pj-agency rv">{t.agency}</p> : null}
      <div className="pj-txt">
        <div className="rv">
          <h3>{t.context}</h3>
          <p>{p.context}</p>
        </div>
        <div className="rv">
          <h3>{t.work}</h3>
          <p>{p.work}</p>
        </div>
      </div>
      {p.gallery.length > 0 && social ? (
        <InstaGrid images={p.gallery} />
      ) : p.gallery.length > 0 ? (
        <div className="gal">
          {p.gallery.map((g) => (
            <Image
              key={g.path}
              className={`rv${g.narrow ? ' narrow' : ''}`}
              src={g.path}
              alt={g.alt}
              width={g.width}
              height={g.height}
              sizes={g.narrow ? '460px' : '(max-width:1240px) 92vw, 1150px'}
            />
          ))}
        </div>
      ) : null}
      <Link className="next" href={`/realisations/${next.slug}`}>
        <small>{t.next}</small>
        <Roll>{next.title}</Roll>
      </Link>
    </section>
  );
}
