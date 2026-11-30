import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { loadAdminData, loadDashboardExtras, loadTasks } from '@/lib/admin-data';
import { DashboardScreen } from './DashboardScreen';

export const metadata: Metadata = { title: 'Tableau de bord' };

export default async function DashboardPage() {
  await requireAdmin();
  const [data, { tasks, links }, extras] = await Promise.all([loadAdminData(), loadTasks(), loadDashboardExtras()]);
  const live = data.projects.filter((p) => !p.deletedAt);
  const media = new Map(data.media.map((m) => [m.id, m]));
  const cats = [...data.categories].sort((a, b) => a.position - b.position);
  const featured = live
    .filter((p) => p.featured)
    .map((p) => {
      const cover = p.coverId ? media.get(p.coverId) : undefined;
      return {
        id: p.id,
        title: p.title,
        categories: cats.filter((c) => p.categoryIds.includes(c.id)).map((c) => c.name).join(' · '),
        src: cover?.src ?? null,
        width: cover?.width ?? 1600,
        height: cover?.height ?? 1000,
      };
    });
  return (
    <DashboardScreen
      counts={{
        published: live.filter((p) => p.published).length,
        drafts: live.filter((p) => !p.published).length,
        newMessages: extras.newMessages.length,
        images: data.media.length,
      }}
      newMessageNames={extras.newMessages}
      tasks={tasks}
      links={links}
      log={extras.log}
      featured={featured}
    />
  );
}
