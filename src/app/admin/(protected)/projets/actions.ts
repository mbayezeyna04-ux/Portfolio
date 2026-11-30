'use server';

import { requireAdmin } from '@/lib/auth';
import { PROJECT_TYPES, slugify } from '@/lib/format';
import { logActivity } from '@/lib/activity';
import { revalidateSite } from '@/lib/revalidate';
import { createSessionClient } from '@/lib/supabase/server';

/*
 * Écritures des projets et des catégories.
 * Chaque action vérifie l'administratrice, écrit (les règles RLS le vérifient aussi),
 * puis remet à jour le site public.
 */

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

type DbError = { code?: string; message: string; details?: string | null };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isId = (v: unknown): v is string => typeof v === 'string' && UUID.test(v);

function explain(e: DbError): string {
  const all = `${e.message} ${e.details ?? ''}`;
  if (all.includes('Quatre projets')) return "4 projets maximum sur l'accueil : retire d'abord une étoile.";
  if (all.includes('projects_published_needs_cover')) return 'Choisis une image de couverture avant de publier ce projet.';
  if (e.code === '23505' && all.includes('categories')) return 'Cette catégorie existe déjà.';
  if (e.code === '23503') return 'Cet élément est encore utilisé ailleurs.';
  return "L'enregistrement n'a pas pu se faire. Réessaie dans un instant.";
}

/** Vérifie l'administratrice, exécute l'écriture, remet le site à jour. */
async function run<T extends object>(
  fn: (sb: Awaited<ReturnType<typeof createSessionClient>>) => Promise<T | DbError>,
  log?: (out: T) => string,
): Promise<Result<T>> {
  await requireAdmin();
  const sb = await createSessionClient();
  try {
    const out = await fn(sb);
    if ('message' in out && typeof out.message === 'string' && !('ok' in out)) return { ok: false, error: explain(out as DbError) };
    if (log) await logActivity(sb, log(out as T));
    revalidateSite();
    return { ok: true, ...(out as T) };
  } catch (e) {
    return { ok: false, error: e instanceof Error && e.message.startsWith('!') ? e.message.slice(1) : "L'enregistrement n'a pas pu se faire. Réessaie dans un instant." };
  }
}

/** Erreur affichée telle quelle à l'administratrice. */
const fail = (text: string): never => {
  throw new Error('!' + text);
};

type Sb = Awaited<ReturnType<typeof createSessionClient>>;

/** Adresse unique : « luxa », sinon « luxa-2 », « luxa-3 »... */
async function uniqueSlug(sb: Sb, title: string, exceptId?: string): Promise<string> {
  const base = slugify(title);
  const { data, error } = await sb.from('projects').select('id, slug').like('slug', `${base}%`);
  if (error) throw error;
  const taken = new Set((data ?? []).filter((r) => r.id !== exceptId).map((r) => r.slug));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

async function topPosition(sb: Sb): Promise<number> {
  const { data } = await sb.from('projects').select('position').order('position').limit(1).maybeSingle();
  return (data?.position ?? 0) - 1;
}

/* ---------- Liste ---------- */

export async function setPublished(id: string, published: boolean) {
  if (!isId(id)) return { ok: false, error: 'Projet introuvable.' } as const;
  return run<{ title: string }>(
    async (sb) => {
      const { data, error } = await sb.from('projects').update({ published }).eq('id', id).select('title').single();
      return error ?? { title: data.title as string };
    },
    (o) => `Projet « ${o.title} » ${published ? 'publié' : 'passé en brouillon'}`,
  );
}

export async function setFeatured(id: string, featured: boolean) {
  if (!isId(id)) return { ok: false, error: 'Projet introuvable.' } as const;
  return run<{ title: string }>(
    async (sb) => {
      const { data, error } = await sb.from('projects').update({ featured }).eq('id', id).select('title').single();
      return error ?? { title: data.title as string };
    },
    (o) => `Projet « ${o.title} » ${featured ? 'mis en avant' : "retiré de l'accueil"}`,
  );
}

export async function reorderProjects(ids: string[]) {
  if (!Array.isArray(ids) || !ids.every(isId)) return { ok: false, error: 'Ordre invalide.' } as const;
  return run(
    async (sb) => {
      const { error } = await sb.rpc('reorder_projects', { ids });
      return error ?? {};
    },
    () => 'Ordre des projets modifié',
  );
}

/** Met à la corbeille (le projet quitte aussi l'accueil). */
export async function trashProject(id: string) {
  if (!isId(id)) return { ok: false, error: 'Projet introuvable.' } as const;
  return run<{ title: string }>(
    async (sb) => {
      const { data, error } = await sb.from('projects').update({ deleted_at: new Date().toISOString(), featured: false }).eq('id', id).select('title').single();
      return error ?? { title: data.title as string };
    },
    (o) => `Projet « ${o.title} » mis à la corbeille`,
  );
}

/**
 * Sort de la corbeille.
 * Depuis le toast « Annuler » : le projet reprend sa place et son étoile.
 * Depuis l'onglet Corbeille : il revient en haut de la liste, sans étoile.
 */
export async function restoreProject(id: string, undo?: { featured: boolean }) {
  if (!isId(id)) return { ok: false, error: 'Projet introuvable.' } as const;
  return run<{ title: string }>(
    async (sb) => {
      const patch = undo ? { deleted_at: null, featured: undo.featured } : { deleted_at: null, featured: false, position: await topPosition(sb) };
      const { data, error } = await sb.from('projects').update(patch).eq('id', id).select('title').single();
      return error ?? { title: data.title as string };
    },
    (o) => `Projet « ${o.title} » restauré`,
  );
}

export async function deleteProjectForever(id: string) {
  if (!isId(id)) return { ok: false, error: 'Projet introuvable.' } as const;
  return run<{ title: string }>(
    async (sb) => {
      const { data, error } = await sb.from('projects').delete().eq('id', id).select('title').single();
      return error ?? { title: data.title as string };
    },
    (o) => `Projet « ${o.title} » supprimé définitivement`,
  );
}

/** Copie en brouillon, placée juste après l'original. */
export async function duplicateProject(id: string) {
  if (!isId(id)) return { ok: false, error: 'Projet introuvable.' } as const;
  return run<{ id: string; title: string }>(async (sb) => {
    const { data: p, error } = await sb
      .from('projects')
      .select('slug, title, client, type, agency_credit, month, year, year_end, context, work, cover_media_id, project_categories(category_id), project_images(media_id, position)')
      .eq('id', id)
      .single();
    if (error) return error;
    const title = `${p.title} (copie)`.slice(0, 120);
    const { data: created, error: e2 } = await sb
      .from('projects')
      .insert({
        slug: await uniqueSlug(sb, `${p.slug}-copie`),
        title,
        client: p.client,
        type: p.type,
        agency_credit: p.agency_credit,
        month: p.month,
        year: p.year,
        year_end: p.year_end,
        context: p.context,
        work: p.work,
        cover_media_id: p.cover_media_id,
        published: false,
        featured: false,
      })
      .select('id')
      .single();
    if (e2) return e2;
    const cats = (p.project_categories as { category_id: string }[]).map((c) => ({ project_id: created.id, category_id: c.category_id }));
    const imgs = (p.project_images as { media_id: string; position: number }[]).map((i) => ({ project_id: created.id, media_id: i.media_id, position: i.position }));
    if (cats.length) {
      const { error: e3 } = await sb.from('project_categories').insert(cats);
      if (e3) return e3;
    }
    if (imgs.length) {
      const { error: e4 } = await sb.from('project_images').insert(imgs);
      if (e4) return e4;
    }
    // Place la copie juste après l'original.
    const { data: order } = await sb.from('projects').select('id').is('deleted_at', null).order('position').order('created_at');
    const ids = (order ?? []).map((r) => r.id).filter((x) => x !== created.id);
    ids.splice(ids.indexOf(id) + 1, 0, created.id);
    const { error: e5 } = await sb.rpc('reorder_projects', { ids });
    if (e5) return e5;
    return { id: created.id as string, title: p.title as string };
  }, (o) => `Projet « ${o.title} » dupliqué en brouillon`);
}

/* ---------- Formulaire ---------- */

export type ProjectInput = {
  id?: string;
  title: string;
  categoryIds: string[];
  month: number | null;
  year: number | null;
  yearEnd: number | null;
  type: string;
  client: string;
  agencyCredit: boolean;
  context: string;
  work: string;
  coverId: string | null;
  galleryIds: string[];
  published: boolean;
  featured: boolean;
};

export async function saveProject(input: ProjectInput) {
  const title = String(input.title ?? '').trim();
  if (!title) return { ok: false, error: 'Donne un titre au projet.' } as const;
  if (title.length > 120) return { ok: false, error: 'Le titre est trop long (120 caractères au maximum).' } as const;
  const categoryIds = [...new Set(input.categoryIds ?? [])];
  if (!categoryIds.length || !categoryIds.every(isId)) return { ok: false, error: 'Choisis au moins une catégorie.' } as const;
  if (!(PROJECT_TYPES as readonly string[]).includes(input.type)) return { ok: false, error: 'Choisis un type de projet.' } as const;
  const month = input.month && input.month >= 1 && input.month <= 12 ? Math.round(input.month) : null;
  const year = input.year && input.year >= 2000 && input.year <= 2100 ? Math.round(input.year) : null;
  const yearEnd = year && input.yearEnd && input.yearEnd > year && input.yearEnd <= 2100 ? Math.round(input.yearEnd) : null;
  if (!year) return { ok: false, error: "Choisis l'année du projet." } as const;
  const coverId = input.coverId && isId(input.coverId) ? input.coverId : null;
  if (input.published && !coverId) return { ok: false, error: 'Choisis une image de couverture avant de publier ce projet.' } as const;
  const galleryIds = [...new Set(input.galleryIds ?? [])].filter(isId);
  const context = String(input.context ?? '').slice(0, 5000);
  const work = String(input.work ?? '').slice(0, 5000);
  if (input.id && !isId(input.id)) return { ok: false, error: 'Projet introuvable.' } as const;

  return run<{ id: string; slug: string }>(async (sb) => {
    const fields = {
      title,
      client: String(input.client ?? '').trim().slice(0, 120),
      type: input.type,
      agency_credit: !!input.agencyCredit,
      month: year ? month : null,
      year,
      year_end: yearEnd,
      context,
      work,
      cover_media_id: coverId,
      published: !!input.published,
      featured: !!input.featured,
    };

    let id = input.id;
    let slug: string;
    if (id) {
      const { data: before, error } = await sb.from('projects').select('slug, title, published').eq('id', id).single();
      if (error) return error;
      // L'adresse suit le titre tant que le projet n'a jamais été publié ; ensuite elle ne change plus.
      slug = !before.published && before.title !== title ? await uniqueSlug(sb, title, id) : before.slug;
      const { error: e2 } = await sb.from('projects').update({ ...fields, slug }).eq('id', id);
      if (e2) return e2;
    } else {
      slug = await uniqueSlug(sb, title);
      const { data, error } = await sb
        .from('projects')
        .insert({ ...fields, slug, position: await topPosition(sb) })
        .select('id')
        .single();
      if (error) return error;
      id = data.id as string;
    }

    // Catégories et galerie : remplacées par la sélection du formulaire.
    const { error: e3 } = await sb.from('project_categories').delete().eq('project_id', id);
    if (e3) return e3;
    const { error: e4 } = await sb.from('project_categories').insert(categoryIds.map((category_id) => ({ project_id: id, category_id })));
    if (e4) return e4;
    const { error: e5 } = await sb.from('project_images').delete().eq('project_id', id);
    if (e5) return e5;
    if (galleryIds.length) {
      const { error: e6 } = await sb.from('project_images').insert(galleryIds.map((media_id, position) => ({ project_id: id, media_id, position })));
      if (e6) return e6;
    }
    return { id: id!, slug };
  }, () => `Projet « ${title} » enregistré${input.published ? '' : ' en brouillon'}`);
}

/* ---------- Catégories ---------- */

const cleanName = (v: string) => String(v ?? '').trim().replace(/\s+/g, ' ');

export async function addCategory(name: string, position?: number) {
  const n = cleanName(name);
  if (!n) return { ok: false, error: 'Donne un nom à la catégorie.' } as const;
  if (n.length > 60) return { ok: false, error: 'Ce nom est trop long (60 caractères au maximum).' } as const;
  return run<{ id: string }>(async (sb) => {
    let pos = position;
    if (pos === undefined) {
      const { data } = await sb.from('categories').select('position').order('position', { ascending: false }).limit(1).maybeSingle();
      pos = (data?.position ?? -1) + 1;
    }
    const { data, error } = await sb.from('categories').insert({ name: n, position: pos }).select('id').single();
    if (error) return error;
    return { id: data.id as string };
  }, () => `Catégorie « ${n} » ajoutée`);
}

export async function renameCategory(id: string, name: string) {
  const n = cleanName(name);
  if (!isId(id)) return { ok: false, error: 'Catégorie introuvable.' } as const;
  if (!n) return { ok: false, error: 'Le nom ne peut pas être vide.' } as const;
  if (n.length > 60) return { ok: false, error: 'Ce nom est trop long (60 caractères au maximum).' } as const;
  return run(async (sb) => {
    const { error } = await sb.from('categories').update({ name: n }).eq('id', id);
    return error ?? {};
  }, () => `Catégorie renommée en « ${n} »`);
}

export async function reorderCategories(ids: string[]) {
  if (!Array.isArray(ids) || !ids.every(isId)) return { ok: false, error: 'Ordre invalide.' } as const;
  return run(async (sb) => {
    const { error } = await sb.rpc('reorder_categories', { ids });
    return error ?? {};
  });
}

/** Supprime une catégorie vide (refusé si un projet, même en corbeille, l'utilise encore). */
export async function deleteCategory(id: string) {
  if (!isId(id)) return { ok: false, error: 'Catégorie introuvable.' } as const;
  return run<{ name: string }>(async (sb) => {
    const { count, error } = await sb.from('project_categories').select('project_id', { count: 'exact', head: true }).eq('category_id', id);
    if (error) return error;
    if (count) fail("Déplace d'abord les projets de cette catégorie.");
    const { data, error: e2 } = await sb.from('categories').delete().eq('id', id).select('name').single();
    return e2 ?? { name: data.name as string };
  }, (o) => `Catégorie « ${o.name} » supprimée`);
}
