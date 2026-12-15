import type { Metadata } from 'next';
import { Cta } from '@/components/Cta';
import { ProjectCard } from '@/components/ProjectCard';
import { ProjectFilters } from '@/components/ProjectFilters';
import { ProjectFolders, type Folder } from '@/components/ProjectFolders';
import { Words } from '@/components/Roll';
import { PAGES } from '@/content/site';
import { getProjects, getVisibleCategories } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Réalisations',
  description: PAGES.realisations.intro,
  alternates: { canonical: '/realisations' },
};

export default async function RealisationsPage() {
  const [projects, categories] = await Promise.all([getProjects(), getVisibleCategories()]);
  const t = PAGES.realisations;

  /* Dossiers dès que deux catégories ont des projets publiés, sinon la barre de filtres simple. */
  const folders: Folder[] | null =
    categories.length >= 2
      ? categories.map((c) => {
          const list = projects.filter((p) => p.categories.includes(c));
          return { name: c, count: list.length, covers: list.slice(0, 3).map((p) => p.cover) };
        })
      : null;

  return (
    <>
      <section className="wrap ptop">
        <h1 className="big" style={{ fontSize: 'clamp(48px,8vw,104px)' }}>
          <Words text={t.title} />
        </h1>
        <p className="rv">{t.intro}</p>
      </section>
      <section className="wrap halo halo-tall" style={{ paddingBottom: 90 }}>
        {folders ? <ProjectFolders all={t.all} folders={folders} /> : <ProjectFilters filters={[t.all, ...categories]} />}
        <div className={folders ? 'grid gone' : 'grid'} id="g">
          {projects.map((p) => (
            <ProjectCard key={p.slug} p={p} />
          ))}
        </div>
      </section>
      <Cta />
    </>
  );
}
