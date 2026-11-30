import 'server-only';
import { cache } from 'react';
import {
  FALLBACK,
  type AboutContent,
  type Category,
  type FaqContent,
  type HomeContent,
  type LegalContent,
  type Media,
  type PhotosContent,
  type ProcessContent,
  type Project,
  type ProjectType,
  type Settings,
  type SiteData,
} from '@/content/site';
import { dateLabel } from './format';
import { storagePublicUrl } from './supabase/env';
import { createPublicClient } from './supabase/server';

/*
 * Lecture du contenu du site dans Supabase, côté serveur.
 * Si Supabase n'est pas configuré ou ne répond pas, le contenu de secours
 * (src/content/site.ts) est affiché : le site et le build ne cassent jamais.
 */

type MediaRow = { id: string; path: string; alt: string; width: number | null; height: number | null };
type ProjectRow = {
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
  published: boolean;
  featured: boolean;
  cover: MediaRow | null;
  project_categories: { categories: { name: string; position: number } | null }[];
  project_images: { position: number; media: MediaRow | null }[];
};
type PhotoRef = { mediaId?: string; alt?: string };

const toMedia = (m: MediaRow, alt?: string): Media => ({
  path: m.path.startsWith('/') ? m.path : storagePublicUrl(m.path),
  alt: alt ?? m.alt,
  width: m.width ?? 1600,
  height: m.height ?? 1000,
});

const toProject = (p: ProjectRow): Project | null => {
  if (!p.cover) return null;
  return {
    slug: p.slug,
    title: p.title,
    categories: p.project_categories
      .map((pc) => pc.categories)
      .filter((c): c is { name: string; position: number } => !!c)
      .sort((a, b) => a.position - b.position)
      .map((c) => c.name),
    date: dateLabel(p),
    type: p.type as ProjectType,
    client: p.client,
    agencyCredit: p.agency_credit,
    context: p.context,
    work: p.work,
    cover: toMedia(p.cover),
    gallery: [...p.project_images]
      .sort((a, b) => a.position - b.position)
      .flatMap((pi) => {
        if (!pi.media) return [];
        const m = toMedia(pi.media);
        return [{ ...m, narrow: m.height > m.width }];
      }),
    published: p.published,
    featured: p.featured,
  };
};

/** Texte du site : le contenu de la base, complété par le secours pour toute clé absente. */
const merge = <T extends object>(base: T, value: unknown): T =>
  value && typeof value === 'object' && !Array.isArray(value) ? { ...base, ...(value as Partial<T>) } : base;

async function fetchFromSupabase(): Promise<SiteData | null> {
  const sb = createPublicClient();
  if (!sb) return null;

  const [projectsRes, categoriesRes, contentRes, settingsRes] = await Promise.all([
    sb
      .from('projects')
      .select(
        'slug, title, client, type, agency_credit, month, year, year_end, context, work, published, featured, position,' +
          ' cover:media!projects_cover_media_id_fkey(id, path, alt, width, height),' +
          ' project_categories(categories(name, position)),' +
          ' project_images(position, media(id, path, alt, width, height))',
      )
      .eq('published', true)
      .is('deleted_at', null)
      .order('position')
      .order('created_at'),
    sb.from('categories').select('name, position').order('position'),
    sb.from('site_content').select('key, value, verified'),
    sb
      .from('settings')
      .select('email, instagram_handle, instagram_url, behance_handle, behance_url, linkedin_handle, linkedin_url, whatsapp, seo_title, seo_description, accent_color')
      .maybeSingle(),
  ]);

  const error = projectsRes.error ?? categoriesRes.error ?? contentRes.error ?? settingsRes.error;
  if (error) throw new Error(error.message);

  const rows = (projectsRes.data ?? []) as unknown as ProjectRow[];
  const content = new Map((contentRes.data ?? []).map((r) => [r.key as string, r]));
  const value = (key: string) => content.get(key)?.value;
  const verified = (key: string, base: boolean) => content.get(key)?.verified ?? base;

  // Photos de l'accueil et de la page À propos.
  const photoRefs = (value('photos') ?? {}) as { home?: PhotoRef; about?: PhotoRef };
  const ids = [photoRefs.home?.mediaId, photoRefs.about?.mediaId].filter((x): x is string => !!x);
  let photoMedia = new Map<string, MediaRow>();
  if (ids.length) {
    const res = await sb.from('media').select('id, path, alt, width, height').in('id', ids);
    if (res.error) throw new Error(res.error.message);
    photoMedia = new Map((res.data as MediaRow[]).map((m) => [m.id, m]));
  }
  const photo = (ref: PhotoRef | undefined, base: Media) => {
    const m = ref?.mediaId ? photoMedia.get(ref.mediaId) : undefined;
    return m ? toMedia(m, ref?.alt || undefined) : base;
  };
  const photos: PhotosContent = {
    home: photo(photoRefs.home, FALLBACK.photos.home),
    about: photo(photoRefs.about, FALLBACK.photos.about),
  };

  const s = settingsRes.data;
  const settings: Settings = s
    ? {
        email: s.email,
        socials: [
          { name: 'Instagram', handle: s.instagram_handle, url: s.instagram_url, icon: 'ig' },
          { name: 'Behance', handle: s.behance_handle, url: s.behance_url, icon: 'be' },
          { name: 'LinkedIn', handle: s.linkedin_handle, url: s.linkedin_url, icon: 'li' },
        ],
        whatsapp: s.whatsapp,
        seoTitle: s.seo_title || FALLBACK.settings.seoTitle,
        seoDescription: s.seo_description || FALLBACK.settings.seoDescription,
        accentColor: /^#[0-9A-Fa-f]{6}$/.test(s.accent_color ?? '') ? s.accent_color : FALLBACK.settings.accentColor,
      }
    : FALLBACK.settings;

  return {
    projects: rows.map(toProject).filter((p): p is Project => !!p),
    categories: (categoriesRes.data ?? []) as Category[],
    home: merge<HomeContent>(FALLBACK.home, value('home')),
    process: { ...merge<ProcessContent>(FALLBACK.process, value('process')), verified: verified('process', FALLBACK.process.verified) },
    faq: { ...merge<FaqContent>(FALLBACK.faq, value('faq')), verified: verified('faq', FALLBACK.faq.verified) },
    about: merge<AboutContent>(FALLBACK.about, value('about')),
    legal: { ...merge<LegalContent>(FALLBACK.legal, value('legal')), verified: verified('legal', FALLBACK.legal.verified) },
    photos,
    settings,
  };
}

/** Tout le contenu, lu une seule fois par rendu. */
const loadSite = cache(async (): Promise<SiteData> => {
  try {
    return (await fetchFromSupabase()) ?? FALLBACK;
  } catch (e) {
    console.warn('[contenu] Supabase ne répond pas, contenu de secours affiché :', e instanceof Error ? e.message : e);
    return FALLBACK;
  }
});

/* ---------- Lectures utilisées par les pages ---------- */

/** Projets publiés, dans l'ordre d'affichage. */
export async function getProjects(): Promise<Project[]> {
  return (await loadSite()).projects.filter((p) => p.published);
}

export async function getProject(slug: string): Promise<Project | null> {
  return (await getProjects()).find((p) => p.slug === slug) ?? null;
}

/** Projets du bandeau « Projets phares ». Sans projet mis en avant, tous les projets défilent (comme la maquette). */
export async function getFeaturedProjects(): Promise<Project[]> {
  const all = await getProjects();
  const featured = all.filter((p) => p.featured);
  return featured.length ? featured : all;
}

/** Catégories qui ont au moins un projet publié, dans l'ordre. */
export async function getVisibleCategories(): Promise<string[]> {
  const { categories } = await loadSite();
  const projects = await getProjects();
  return [...categories]
    .sort((a, b) => a.position - b.position)
    .map((c) => c.name)
    .filter((name) => projects.some((p) => p.categories.includes(name)));
}

export async function getHome(): Promise<HomeContent> {
  return (await loadSite()).home;
}
export async function getProcess(): Promise<ProcessContent> {
  return (await loadSite()).process;
}
export async function getFaq(): Promise<FaqContent> {
  return (await loadSite()).faq;
}
export async function getAbout(): Promise<AboutContent> {
  return (await loadSite()).about;
}
export async function getPhotos(): Promise<PhotosContent> {
  return (await loadSite()).photos;
}
export async function getLegal(): Promise<LegalContent> {
  return (await loadSite()).legal;
}
export async function getSettings(): Promise<Settings> {
  return (await loadSite()).settings;
}
