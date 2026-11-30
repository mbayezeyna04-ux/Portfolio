import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { loadAdminData } from '@/lib/admin-data';
import { ProjectForm } from '../ProjectForm';

export const metadata: Metadata = { title: 'Modifier le projet' };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const [{ id }, data] = await Promise.all([params, loadAdminData()]);
  const project = data.projects.find((p) => p.id === id && !p.deletedAt);
  if (!project) notFound();
  const featuredOthers = data.projects.filter((p) => p.featured && !p.deletedAt && p.id !== id).length;
  return <ProjectForm key={project.id} project={project} categories={data.categories} media={data.media} featuredOthers={featuredOthers} />;
}
