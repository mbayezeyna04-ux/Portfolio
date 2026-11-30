import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { loadContent } from '@/lib/admin-data';
import { ContentScreen } from './ContentScreen';

export const metadata: Metadata = { title: 'Contenu du site' };

export default async function ContentPage() {
  await requireAdmin();
  const content = await loadContent();
  return <ContentScreen content={content} />;
}
