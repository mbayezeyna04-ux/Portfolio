import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { loadAdminData } from '@/lib/admin-data';
import { ProjectsScreen } from './ProjectsScreen';

export const metadata: Metadata = { title: 'Projets' };

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ onglet?: string }> }) {
  await requireAdmin();
  const [{ onglet }, data] = await Promise.all([searchParams, loadAdminData()]);
  const tab = onglet === 'categories' || onglet === 'corbeille' ? onglet : 'liste';
  return <ProjectsScreen projects={data.projects} categories={data.categories} media={data.media} tab={tab} />;
}
