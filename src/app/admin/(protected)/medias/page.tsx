import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { loadAdminData } from '@/lib/admin-data';
import { MediaScreen } from './MediaScreen';

export const metadata: Metadata = { title: 'Médiathèque' };

export default async function MediaPage() {
  await requireAdmin();
  const { media } = await loadAdminData();
  return <MediaScreen media={media} />;
}
