import 'server-only';
import { FALLBACK, type AboutContent, type FaqContent, type HomeContent, type LegalContent, type ProcessContent } from '@/content/site';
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

/* ---------- Étape 5 : contenu, réglages, agenda, tableau de bord ---------- */

/** Date du jour à Dakar (AAAA-MM-JJ), pour les retards de l'agenda. */
export function todayDakar(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Dakar' }).format(new Date());
}

export type PhotoSlot = { mediaId: string | null; alt: string; src: string; width: number; height: number };
export type AdminContent = {
  home: HomeContent;
  process: ProcessContent;
  faq: FaqContent;
  about: AboutContent;
  legal: LegalContent;
  photos: { home: PhotoSlot; about: PhotoSlot };
};

const merge = <T extends object>(base: T, value: unknown): T =>
  value && typeof value === 'object' && !Array.isArray(value) ? { ...base, ...(value as Partial<T>) } : base;

/** Textes du site tels qu'enregistrés (complétés par le contenu de secours si une clé manque). */
export async function loadContent(): Promise<AdminContent> {
  const sb = await createSessionClient();
  const { data, error } = await sb.from('site_content').select('key, value, verified');
  if (error) throw new Error(error.message);
  const row = new Map((data ?? []).map((r) => [r.key as string, r]));
  const v = (k: string) => row.get(k)?.value;

  const refs = (v('photos') ?? {}) as { home?: { mediaId?: string; alt?: string }; about?: { mediaId?: string; alt?: string } };
  const ids = [refs.home?.mediaId, refs.about?.mediaId].filter((x): x is string => !!x);
  const media = new Map<string, MediaRow>();
  if (ids.length) {
    const res = await sb.from('media').select('id, path, name, alt, width, height, size, created_at').in('id', ids);
    (res.data as MediaRow[] | null)?.forEach((m) => media.set(m.id, m));
  }
  const slot = (ref: { mediaId?: string; alt?: string } | undefined, base: { path: string; alt: string; width: number; height: number }): PhotoSlot => {
    const m = ref?.mediaId ? media.get(ref.mediaId) : undefined;
    return m
      ? { mediaId: m.id, alt: ref?.alt || m.alt, src: mediaSrc(m.path), width: m.width ?? 1000, height: m.height ?? 1400 }
      : { mediaId: null, alt: ref?.alt || base.alt, src: base.path, width: base.width, height: base.height };
  };

  return {
    home: merge(FALLBACK.home, v('home')),
    process: { ...merge(FALLBACK.process, v('process')), verified: row.get('process')?.verified ?? false },
    faq: { ...merge(FALLBACK.faq, v('faq')), verified: row.get('faq')?.verified ?? false },
    about: merge(FALLBACK.about, v('about')),
    legal: { ...merge(FALLBACK.legal, v('legal')), verified: row.get('legal')?.verified ?? false },
    photos: { home: slot(refs.home, FALLBACK.photos.home), about: slot(refs.about, FALLBACK.photos.about) },
  };
}

export type AdminSettings = {
  email: string;
  instagram_handle: string;
  instagram_url: string;
  behance_handle: string;
  behance_url: string;
  linkedin_handle: string;
  linkedin_url: string;
  whatsapp: string;
  notify_enabled: boolean;
  notify_email: string;
  confirm_enabled: boolean;
  confirm_text: string;
  accent_color: string;
  seo_title: string;
  seo_description: string;
};

export async function loadSettingsAdmin(): Promise<AdminSettings> {
  const sb = await createSessionClient();
  const { data, error } = await sb
    .from('settings')
    .select('email, instagram_handle, instagram_url, behance_handle, behance_url, linkedin_handle, linkedin_url, whatsapp, notify_enabled, notify_email, confirm_enabled, confirm_text, accent_color, seo_title, seo_description')
    .maybeSingle();
  if (error) throw new Error(error.message);
  const s = FALLBACK.settings;
  return (
    (data as AdminSettings | null) ?? {
      email: s.email,
      instagram_handle: s.socials[0].handle,
      instagram_url: '',
      behance_handle: s.socials[1].handle,
      behance_url: '',
      linkedin_handle: s.socials[2].handle,
      linkedin_url: '',
      whatsapp: s.whatsapp,
      notify_enabled: true,
      notify_email: '',
      confirm_enabled: true,
      confirm_text: '',
      accent_color: '#00638E',
      seo_title: s.seoTitle,
      seo_description: s.seoDescription,
    }
  );
}

export type TaskTag = 'client' | 'rdv' | 'portfolio' | 'perso';
export type AdminTask = {
  id: string;
  title: string;
  date: string;
  time: string;
  tag: TaskTag;
  urgent: boolean;
  note: string;
  linkType: 'project' | 'message' | null;
  linkId: string | null;
  done: boolean;
};
export type LinkOption = { type: 'project' | 'message'; id: string; label: string };

type TaskRow = { id: string; title: string; date: string; time: string | null; tag: TaskTag; urgent: boolean; note: string; link_type: 'project' | 'message' | null; link_id: string | null; done: boolean };

const toTask = (t: TaskRow): AdminTask => ({
  id: t.id,
  title: t.title,
  date: t.date,
  time: t.time ? t.time.slice(0, 5) : '',
  tag: t.tag,
  urgent: t.urgent,
  note: t.note,
  linkType: t.link_type,
  linkId: t.link_id,
  done: t.done,
});

/** Tâches de l'agenda et liste des projets et messages auxquels les lier. */
export async function loadTasks(): Promise<{ tasks: AdminTask[]; links: LinkOption[] }> {
  const sb = await createSessionClient();
  const [t, p, m] = await Promise.all([
    sb.from('tasks').select('id, title, date, time, tag, urgent, note, link_type, link_id, done').order('date').order('time', { nullsFirst: false }).limit(3000),
    sb.from('projects').select('id, title').is('deleted_at', null).order('position'),
    sb.from('messages').select('id, name').order('created_at', { ascending: false }).limit(200),
  ]);
  const error = t.error ?? p.error ?? m.error;
  if (error) throw new Error(error.message);
  return {
    tasks: ((t.data ?? []) as TaskRow[]).map(toTask),
    links: [
      ...(p.data ?? []).map((x) => ({ type: 'project' as const, id: x.id as string, label: `Projet : ${x.title}` })),
      ...(m.data ?? []).map((x) => ({ type: 'message' as const, id: x.id as string, label: `Message : ${x.name}` })),
    ],
  };
}

/** Badges du menu : nouveaux messages et tâches en retard. */
export async function loadBadges(): Promise<{ messages: number; late: number }> {
  try {
    const sb = await createSessionClient();
    const [m, t] = await Promise.all([
      sb.from('messages').select('id', { count: 'exact', head: true }).eq('status', 'nouveau'),
      sb.from('tasks').select('id', { count: 'exact', head: true }).eq('done', false).lt('date', todayDakar()),
    ]);
    return { messages: m.count ?? 0, late: t.count ?? 0 };
  } catch {
    return { messages: 0, late: 0 };
  }
}

/** Tableau de bord : alerte messages, chiffres, journal. */
export async function loadDashboardExtras() {
  const sb = await createSessionClient();
  const [msgs, log] = await Promise.all([
    sb.from('messages').select('name').eq('status', 'nouveau').order('created_at', { ascending: false }).limit(20),
    sb.from('activity_log').select('text, created_at').order('created_at', { ascending: false }).limit(6),
  ]);
  return {
    newMessages: (msgs.data ?? []).map((x) => x.name as string),
    log: (log.data ?? []).map((x) => ({ text: x.text as string, at: x.created_at as string })),
  };
}

/* ---------- Étape 6 : messages ---------- */

export type MessageStatus = 'nouveau' | 'lu' | 'repondu' | 'archive';
export type AdminMessage = {
  id: string;
  name: string;
  email: string;
  phone: string;
  projectType: string;
  body: string;
  status: MessageStatus;
  notes: string;
  createdAt: string;
};

export async function loadMessages(): Promise<{ messages: AdminMessage[]; notifyEnabled: boolean }> {
  const sb = await createSessionClient();
  const [m, s] = await Promise.all([
    sb.from('messages').select('id, name, email, phone, project_type, body, status, notes, created_at').order('created_at', { ascending: false }).limit(1000),
    sb.from('settings').select('notify_enabled').maybeSingle(),
  ]);
  if (m.error) throw new Error(m.error.message);
  return {
    messages: (m.data ?? []).map((r) => ({
      id: r.id as string,
      name: r.name as string,
      email: r.email as string,
      phone: r.phone as string,
      projectType: r.project_type as string,
      body: r.body as string,
      status: r.status as MessageStatus,
      notes: r.notes as string,
      createdAt: r.created_at as string,
    })),
    notifyEnabled: s.data?.notify_enabled ?? true,
  };
}
