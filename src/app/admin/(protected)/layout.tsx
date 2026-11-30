import { requireAdmin } from '@/lib/auth';
import { getPhotos } from '@/lib/content';
import { Shell } from './Shell';

/* Toutes les pages de ce groupe exigent une administratrice connectée (en plus du proxy). */
export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const { home } = await getPhotos();
  return <Shell photo={home}>{children}</Shell>;
}
