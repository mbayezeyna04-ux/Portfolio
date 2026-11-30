'use server';

import { logActivity } from '@/lib/activity';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

/* Écritures de l'écran Messages (privé : le site public n'est pas concerné). */

type Result = { ok: true } | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STATUSES = ['nouveau', 'lu', 'repondu', 'archive'];
const FAILED = "L'enregistrement n'a pas pu se faire. Réessaie dans un instant.";

export async function setMessageStatus(id: string, status: string): Promise<Result> {
  await requireAdmin();
  if (!UUID.test(id) || !STATUSES.includes(status)) return { ok: false, error: 'Message introuvable.' };
  const sb = await createSessionClient();
  const { error } = await sb.from('messages').update({ status }).eq('id', id);
  return error ? { ok: false, error: FAILED } : { ok: true };
}

/** Ouverture d'un message : « Nouveau » devient « Lu ». */
export async function markRead(id: string): Promise<Result> {
  await requireAdmin();
  if (!UUID.test(id)) return { ok: false, error: 'Message introuvable.' };
  const sb = await createSessionClient();
  const { error } = await sb.from('messages').update({ status: 'lu' }).eq('id', id).eq('status', 'nouveau');
  return error ? { ok: false, error: FAILED } : { ok: true };
}

export async function saveMessageNotes(id: string, notes: string): Promise<Result> {
  await requireAdmin();
  if (!UUID.test(id)) return { ok: false, error: 'Message introuvable.' };
  const sb = await createSessionClient();
  const { error } = await sb.from('messages').update({ notes: String(notes ?? '').slice(0, 5000) }).eq('id', id);
  return error ? { ok: false, error: FAILED } : { ok: true };
}

export async function deleteMessage(id: string): Promise<Result> {
  await requireAdmin();
  if (!UUID.test(id)) return { ok: false, error: 'Message introuvable.' };
  const sb = await createSessionClient();
  const { data, error } = await sb.from('messages').delete().eq('id', id).select('name').single();
  if (error) return { ok: false, error: FAILED };
  await logActivity(sb, `Message de ${data.name} supprimé`);
  return { ok: true };
}
