import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { loadSettingsAdmin } from '@/lib/admin-data';
import { SITE_URL } from '@/lib/site-url';
import { SettingsScreen } from './SettingsScreen';

export const metadata: Metadata = { title: 'Paramètres' };

export default async function SettingsPage() {
  await requireAdmin();
  const settings = await loadSettingsAdmin();
  return <SettingsScreen settings={settings} siteHost={new URL(SITE_URL).host} />;
}
