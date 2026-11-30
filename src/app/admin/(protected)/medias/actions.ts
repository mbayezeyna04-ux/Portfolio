'use server';

import { requireAdmin } from '@/lib/auth';
import { logActivity } from '@/lib/activity';
import { revalidateSite } from '@/lib/revalidate';
import { createSessionClient } from '@/lib/supabase/server';

/*
 * Écritures de la médiathèque. Les images sont déjà compressées en WebP
 * dans le navigateur ; elles sont rangées dans le bucket « media ».
 */

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TYPES: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/avif': 'avif', 'image/gif': 'gif' };
const MAX_BYTES = 4 * 1024 * 1024;
const FAILED = "L'enregistrement n'a pas pu se faire. Réessaie dans un instant.";

export async function uploadMedia(form: FormData): Promise<Result<{ id: string }>> {
  await requireAdmin();
  const file = form.get('file');
  if (!(file instanceof Blob) || !file.size) return { ok: false, error: "L'image est vide." };
  const ext = TYPES[file.type];
  if (!ext) return { ok: false, error: "Ce format d'image n'est pas accepté." };
  if (file.size > MAX_BYTES) return { ok: false, error: 'Cette image reste trop lourde, même allégée (4 Mo au maximum).' };
  const width = Math.round(Number(form.get('width')));
  const height = Math.round(Number(form.get('height')));
  const name = String(form.get('name') ?? '').trim().slice(0, 200) || 'image';

  const sb = await createSessionClient();
  const path = `uploads/${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  const up = await sb.storage.from('media').upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false });
  if (up.error) return { ok: false, error: "L'image n'a pas pu être envoyée. Réessaie dans un instant." };

  const { data, error } = await sb
    .from('media')
    .insert({ path, name, alt: '', width: width > 0 ? width : null, height: height > 0 ? height : null, size: file.size })
    .select('id')
    .single();
  if (error) {
    await sb.storage.from('media').remove([path]);
    return { ok: false, error: FAILED };
  }
  await logActivity(sb, `Image « ${name} » ajoutée`);
  return { ok: true, id: data.id as string };
}

export async function updateMediaAlt(id: string, alt: string): Promise<Result> {
  await requireAdmin();
  if (!UUID.test(id)) return { ok: false, error: 'Image introuvable.' };
  const sb = await createSessionClient();
  const { data, error } = await sb.from('media').update({ alt: String(alt ?? '').trim().slice(0, 300) }).eq('id', id).select('name').single();
  if (error) return { ok: false, error: FAILED };
  await logActivity(sb, `Description de l'image « ${data.name} » enregistrée`);
  revalidateSite(); // le texte alternatif apparaît sur le site
  return { ok: true };
}

/** Supprime une image, seulement si elle n'est utilisée nulle part. */
export async function deleteMedia(id: string): Promise<Result> {
  await requireAdmin();
  if (!UUID.test(id)) return { ok: false, error: 'Image introuvable.' };
  const sb = await createSessionClient();

  const [cover, gallery, photos, row] = await Promise.all([
    sb.from('projects').select('id', { count: 'exact', head: true }).eq('cover_media_id', id),
    sb.from('project_images').select('project_id', { count: 'exact', head: true }).eq('media_id', id),
    sb.from('site_content').select('value').eq('key', 'photos').maybeSingle(),
    sb.from('media').select('path, name').eq('id', id).maybeSingle(),
  ]);
  if (cover.error || gallery.error || photos.error || row.error) return { ok: false, error: FAILED };
  const ph = (photos.data?.value ?? {}) as { home?: { mediaId?: string }; about?: { mediaId?: string } };
  if (cover.count || gallery.count || ph.home?.mediaId === id || ph.about?.mediaId === id)
    return { ok: false, error: "Cette image est utilisée : retire-la d'abord des projets ou des photos du site." };
  if (!row.data) return { ok: true };

  const { error } = await sb.from('media').delete().eq('id', id);
  if (error) return { ok: false, error: FAILED };
  // Les images d'origine (public/images/...) restent dans le code ; les autres quittent le stockage.
  if (!row.data.path.startsWith('/')) await sb.storage.from('media').remove([row.data.path]);
  await logActivity(sb, `Image « ${row.data.name} » supprimée`);
  return { ok: true };
}
