import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { loadAdminData } from '@/lib/admin-data';
import { ProjectForm } from '../ProjectForm';

export const metadata: Metadata = { title: 'Nouveau projet' };

export default async function NewProjectPage() {
  await requireAdmin();
  const data = await loadAdminData();
  const featuredOthers = data.projects.filter((p) => p.featured && !p.deletedAt).length;
  return <ProjectForm project={null} categories={data.categories} media={data.media} featuredOthers={featuredOthers} />;
}
