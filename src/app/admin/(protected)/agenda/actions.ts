'use server';

import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

/*
 * Écritures de l'agenda (privé : jamais visible sur le site public,
 * donc aucune mise à jour du site n'est nécessaire).
 */

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const TAGS = ['client', 'rdv', 'portfolio', 'perso'];
const FAILED = "L'enregistrement n'a pas pu se faire. Réessaie dans un instant.";

export type TaskInput = {
  title: string;
  date: string;
  time: string;
  tag: string;
  urgent: boolean;
  note: string;
  linkType: 'project' | 'message' | null;
  linkId: string | null;
};

function clean(t: TaskInput): { error: string } | Record<string, unknown> {
  const title = String(t.title ?? '').trim();
  if (!title) return { error: "La tâche a besoin d'un titre." };
  if (title.length > 200) return { error: 'Le titre est trop long (200 caractères au maximum).' };
  if (!DATE.test(t.date)) return { error: 'Choisis le jour de la tâche.' };
  const time = t.time ? String(t.time).slice(0, 5) : '';
  if (time && !TIME.test(time)) return { error: "L'heure n'est pas valide." };
  const linked = (t.linkType === 'project' || t.linkType === 'message') && UUID.test(String(t.linkId));
  return {
    title,
    date: t.date,
    time: time || null,
    tag: TAGS.includes(t.tag) ? t.tag : 'client',
    urgent: !!t.urgent,
    note: String(t.note ?? '').slice(0, 2000),
    link_type: linked ? t.linkType : null,
    link_id: linked ? t.linkId : null,
  };
}

export async function addTask(title: string, date: string): Promise<Result<{ id: string }>> {
  await requireAdmin();
  const row = clean({ title, date, time: '', tag: 'client', urgent: false, note: '', linkType: null, linkId: null });
  if ('error' in row) return { ok: false, error: row.error as string };
  const sb = await createSessionClient();
  const { data, error } = await sb.from('tasks').insert(row).select('id').single();
  if (error) return { ok: false, error: FAILED };
  return { ok: true, id: data.id as string };
}

export async function updateTask(id: string, input: TaskInput): Promise<Result> {
  await requireAdmin();
  if (!UUID.test(id)) return { ok: false, error: 'Tâche introuvable.' };
  const row = clean(input);
  if ('error' in row) return { ok: false, error: row.error as string };
  const sb = await createSessionClient();
  const { error } = await sb.from('tasks').update(row).eq('id', id);
  return error ? { ok: false, error: FAILED } : { ok: true };
}

export async function setTaskDone(id: string, done: boolean): Promise<Result> {
  await requireAdmin();
  if (!UUID.test(id)) return { ok: false, error: 'Tâche introuvable.' };
  const sb = await createSessionClient();
  const { error } = await sb.from('tasks').update({ done: !!done }).eq('id', id);
  return error ? { ok: false, error: FAILED } : { ok: true };
}

export async function moveTask(id: string, date: string): Promise<Result> {
  await requireAdmin();
  if (!UUID.test(id) || !DATE.test(date)) return { ok: false, error: 'Tâche introuvable.' };
  const sb = await createSessionClient();
  const { error } = await sb.from('tasks').update({ date }).eq('id', id);
  return error ? { ok: false, error: FAILED } : { ok: true };
}

export async function deleteTask(id: string): Promise<Result> {
  await requireAdmin();
  if (!UUID.test(id)) return { ok: false, error: 'Tâche introuvable.' };
  const sb = await createSessionClient();
  const { error } = await sb.from('tasks').delete().eq('id', id);
  return error ? { ok: false, error: FAILED } : { ok: true };
}

/** Annulation d'une suppression : la tâche revient telle quelle. */
export async function restoreTask(id: string, input: TaskInput & { done: boolean }): Promise<Result> {
  await requireAdmin();
  if (!UUID.test(id)) return { ok: false, error: 'Tâche introuvable.' };
  const row = clean(input);
  if ('error' in row) return { ok: false, error: row.error as string };
  const sb = await createSessionClient();
  const { error } = await sb.from('tasks').insert({ ...row, id, done: !!input.done });
  return error ? { ok: false, error: FAILED } : { ok: true };
}
