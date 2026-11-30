import { requireAdmin } from '@/lib/auth';
import { loadAccent, loadBadges } from '@/lib/admin-data';
import { getPhotos } from '@/lib/content';
import { Shell } from './Shell';

/* Toutes les pages de ce groupe exigent une administratrice connectée (en plus du proxy). */
export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [{ home }, accent, badges] = await Promise.all([getPhotos(), loadAccent(), loadBadges()]);
  return (
    <Shell photo={home} accent={accent} badges={badges}>
      {children}
    </Shell>
  );
}
