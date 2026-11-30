import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { loadTasks } from '@/lib/admin-data';
import { AgendaScreen } from './AgendaScreen';

export const metadata: Metadata = { title: 'Agenda' };

export default async function AgendaPage() {
  await requireAdmin();
  const { tasks, links } = await loadTasks();
  return <AgendaScreen tasks={tasks} links={links} />;
}
