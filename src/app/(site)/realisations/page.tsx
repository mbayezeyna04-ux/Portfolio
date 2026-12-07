import type { Metadata } from 'next';
import { Cta } from '@/components/Cta';
import { ProjectCard } from '@/components/ProjectCard';
import { ProjectFilters } from '@/components/ProjectFilters';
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

  return (
    <>
      <section className="wrap ptop">
        <h1 className="big" style={{ fontSize: 'clamp(48px,8vw,104px)' }}>
          <Words text={t.title} />
        </h1>
        <p className="rv">{t.intro}</p>
      </section>
      <section className="wrap halo halo-tall" style={{ paddingBottom: 90 }}>
        <ProjectFilters filters={[t.all, ...categories]} />
        <div className="grid" id="g">
          {projects.map((p) => (
            <ProjectCard key={p.slug} p={p} />
          ))}
        </div>
      </section>
      <Cta />
    </>
  );
}
