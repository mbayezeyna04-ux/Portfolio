import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { loadMessages } from '@/lib/admin-data';
import { MessagesScreen } from './MessagesScreen';

export const metadata: Metadata = { title: 'Messages' };

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  await requireAdmin();
  const [{ id }, data] = await Promise.all([searchParams, loadMessages()]);
  return <MessagesScreen messages={data.messages} notifyEnabled={data.notifyEnabled} initialId={id} />;
}
