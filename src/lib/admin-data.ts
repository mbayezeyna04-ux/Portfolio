import 'server-only';
import { storagePublicUrl } from './supabase/env';
import { createSessionClient } from './supabase/server';

/*
 * Lectures du dashboard, avec la session de l'administratrice
 * (les règles RLS lui donnent accès à tout : brouillons, corbeille...).
 */

export type AdminCategory = { id: string; name: string; position: number };

export type AdminMedia = {
  id: string;
  path: string;
  src: string;
  name: string;
  alt: string;
  width: number;
  height: number;
  size: number | null;
  createdAt: string;
  /** Où l'image est utilisée : « Projet Luxa », « Photos du site »... */
  usedBy: string[];
};

export type AdminProject = {
  id: string;
  slug: string;
  title: string;
  client: string;
  type: string;
  agencyCredit: boolean;
  month: number | null;
  year: number | null;
  yearEnd: number | null;
  context: string;
  work: string;
  coverId: string | null;
  published: boolean;
  featured: boolean;
  position: number;
  deletedAt: string | null;
  categoryIds: string[];
  galleryIds: string[];
};

type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  client: string;
  type: string;
  agency_credit: boolean;
  month: number | null;
  year: number | null;
  year_end: number | null;
  context: string;
  work: string;
  cover_media_id: string | null;
  published: boolean;
  featured: boolean;
  position: number;
  deleted_at: string | null;
  project_categories: { category_id: string }[];
  project_images: { media_id: string; position: number }[];
};

type MediaRow = { id: string; path: string; name: string; alt: string; width: number | null; height: number | null; size: number | null; created_at: string };

const mediaSrc = (path: string) => (path.startsWith('/') ? path : storagePublicUrl(path));

/** Projets (y compris brouillons et corbeille), catégories et images, en une fois. */
export async function loadAdminData() {
  const sb = await createSessionClient();
  const [p, c, m, photos] = await Promise.all([
    sb
      .from('projects')
      .select(
        'id, slug, title, client, type, agency_credit, month, year, year_end, context, work, cover_media_id, published, featured, position, deleted_at, project_categories(category_id), project_images(media_id, position)',
      )
      .order('position')
      .order('created_at'),
    sb.from('categories').select('id, name, position').order('position'),
    sb.from('media').select('id, path, name, alt, width, height, size, created_at').order('created_at', { ascending: false }),
    sb.from('site_content').select('value').eq('key', 'photos').maybeSingle(),
  ]);
  const error = p.error ?? c.error ?? m.error ?? photos.error;
  if (error) throw new Error(error.message);

  const projects: AdminProject[] = ((p.data ?? []) as ProjectRow[]).map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    client: r.client,
    type: r.type,
    agencyCredit: r.agency_credit,
    month: r.month,
    year: r.year,
    yearEnd: r.year_end,
    context: r.context,
    work: r.work,
    coverId: r.cover_media_id,
    published: r.published,
    featured: r.featured,
    position: r.position,
    deletedAt: r.deleted_at,
    categoryIds: r.project_categories.map((x) => x.category_id),
    galleryIds: [...r.project_images].sort((a, b) => a.position - b.position).map((x) => x.media_id),
  }));

  // Utilisation de chaque image : couvertures, galeries (y compris brouillons et corbeille), photos du site.
  const usage = new Map<string, string[]>();
  const use = (id: string | null | undefined, label: string) => {
    if (!id) return;
    const list = usage.get(id) ?? [];
    if (!list.includes(label)) list.push(label);
    usage.set(id, list);
  };
  for (const pr of projects) {
    const label = `${pr.title}${pr.deletedAt ? ' (corbeille)' : ''}`;
    use(pr.coverId, label);
    pr.galleryIds.forEach((id) => use(id, label));
  }
  const ph = (photos.data?.value ?? {}) as { home?: { mediaId?: string }; about?: { mediaId?: string } };
  use(ph.home?.mediaId, 'Photos du site');
  use(ph.about?.mediaId, 'Photos du site');

  const media: AdminMedia[] = ((m.data ?? []) as MediaRow[]).map((r) => ({
    id: r.id,
    path: r.path,
    src: mediaSrc(r.path),
    name: r.name || r.path.split('/').pop() || 'image',
    alt: r.alt,
    width: r.width ?? 1600,
    height: r.height ?? 1000,
    size: r.size,
    createdAt: r.created_at,
    usedBy: usage.get(r.id) ?? [],
  }));

  return { projects, categories: (c.data ?? []) as AdminCategory[], media };
}

/** Couleur d'accent choisie dans les Paramètres (azur par défaut). */
export async function loadAccent(): Promise<string> {
  try {
    const sb = await createSessionClient();
    const { data } = await sb.from('settings').select('accent_color').maybeSingle();
    return /^#[0-9A-Fa-f]{6}$/.test(data?.accent_color ?? '') ? data!.accent_color : '#00638E';
  } catch {
    return '#00638E';
  }
}
