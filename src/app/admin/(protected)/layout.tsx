import { requireAdmin } from '@/lib/auth';
import { loadAccent } from '@/lib/admin-data';
import { getPhotos } from '@/lib/content';
import { Shell } from './Shell';

/* Toutes les pages de ce groupe exigent une administratrice connectée (en plus du proxy). */
export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [{ home }, accent] = await Promise.all([getPhotos(), loadAccent()]);
  return (
    <Shell photo={home} accent={accent}>
      {children}
    </Shell>
  );
}
