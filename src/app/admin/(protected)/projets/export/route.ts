import { NextResponse, type NextRequest } from 'next/server';
import { getAdminUser } from '@/lib/auth';
import { dateLabel } from '@/lib/format';
import { SITE_URL } from '@/lib/site-url';
import { storagePublicUrl } from '@/lib/supabase/env';
import { createSessionClient } from '@/lib/supabase/server';

/*
 * Export des projets depuis le dashboard (réservé à l'administratrice).
 *   ?format=csv  : tableur (Excel, Google Sheets), un projet par ligne.
 *   ?format=json : sauvegarde complète (projets, catégories, images), à garder en lieu sûr.
 * Les images ne sont pas dans le fichier : leurs adresses le sont.
 */

export const dynamic = 'force-dynamic';

type Media = { id: string; path: string; name: string; alt: string; width: number | null; height: number | null };
type Row = {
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
  published: boolean;
  featured: boolean;
  position: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  cover: Media | null;
  project_categories: { categories: { name: string; position: number } | null }[];
  project_images: { position: number; media: Media | null }[];
};

const imageUrl = (path: string) => (path.startsWith('/') ? `${SITE_URL}${path}` : storagePublicUrl(path));
const day = (iso: string) => iso.slice(0, 10);

/** Cellule CSV : entre guillemets si besoin (séparateur point-virgule, comme Excel en français). */
const cell = (v: unknown) => {
  const s = String(v ?? '');
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(req: NextRequest) {
  if (!(await getAdminUser())) return NextResponse.json({ error: 'Connexion requise.' }, { status: 401 });
  const format = req.nextUrl.searchParams.get('format') === 'json' ? 'json' : 'csv';

  const sb = await createSessionClient();
  const [p, c] = await Promise.all([
    sb
      .from('projects')
      .select(
        'id, slug, title, client, type, agency_credit, month, year, year_end, context, work, published, featured, position, deleted_at, created_at, updated_at,' +
          ' cover:media!projects_cover_media_id_fkey(id, path, name, alt, width, height),' +
          ' project_categories(categories(name, position)),' +
          ' project_images(position, media(id, path, name, alt, width, height))',
      )
      .order('position')
      .order('created_at'),
    sb.from('categories').select('name, position').order('position'),
  ]);
  if (p.error || c.error) return NextResponse.json({ error: "L'export n'a pas pu se faire. Réessaie dans un instant." }, { status: 500 });

  const rows = (p.data ?? []) as unknown as Row[];
  // Projets actifs d'abord (dans l'ordre du site), puis ceux de la corbeille.
  rows.sort((a, b) => Number(!!a.deleted_at) - Number(!!b.deleted_at) || a.position - b.position);
  const cats = (r: Row) =>
    r.project_categories
      .map((x) => x.categories)
      .filter((x): x is { name: string; position: number } => !!x)
      .sort((a, b) => a.position - b.position)
      .map((x) => x.name);
  const gallery = (r: Row) =>
    [...r.project_images]
      .sort((a, b) => a.position - b.position)
      .map((x) => x.media)
      .filter((x): x is Media => !!x);
  const status = (r: Row) => (r.deleted_at ? 'Corbeille' : r.published ? 'Publié' : 'Brouillon');
  const stamp = new Date().toISOString().slice(0, 10);

  if (format === 'json') {
    const data = {
      export: 'Portfolio de Seynabou Mbaye : projets',
      date: new Date().toISOString(),
      site: SITE_URL,
      categories: (c.data ?? []).map((x) => x.name),
      projects: rows.map((r) => ({
        title: r.title,
        slug: r.slug,
        url: `${SITE_URL}/realisations/${r.slug}`,
        status: status(r),
        published: r.published,
        featured: r.featured,
        position: r.position,
        categories: cats(r),
        date: dateLabel(r),
        month: r.month,
        year: r.year,
        yearEnd: r.year_end,
        type: r.type,
        client: r.client,
        agencyCredit: r.agency_credit,
        context: r.context,
        work: r.work,
        cover: r.cover ? { url: imageUrl(r.cover.path), path: r.cover.path, name: r.cover.name, alt: r.cover.alt, width: r.cover.width, height: r.cover.height } : null,
        gallery: gallery(r).map((m) => ({ url: imageUrl(m.path), path: m.path, name: m.name, alt: m.alt, width: m.width, height: m.height })),
        deletedAt: r.deleted_at,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      })),
    };
    return new NextResponse(JSON.stringify(data, null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="projets-sauvegarde-${stamp}.json"`,
        'Cache-Control': 'no-store',
      },
    });
  }

  const header = [
    'Titre',
    'Statut',
    'Mis en avant',
    'Catégories',
    'Date',
    'Type de projet',
    'Client',
    'Label des Créatifs',
    'Le contexte',
    "Ce que j'ai fait",
    'Adresse sur le site',
    'Image de couverture',
    'Galerie',
    'Créé le',
    'Modifié le',
  ];
  const lines = rows.map((r) =>
    [
      r.title,
      status(r),
      r.featured ? 'Oui' : 'Non',
      cats(r).join(', '),
      dateLabel(r),
      r.type,
      r.client,
      r.agency_credit ? 'Oui' : 'Non',
      r.context,
      r.work,
      r.deleted_at ? '' : `${SITE_URL}/realisations/${r.slug}`,
      r.cover ? imageUrl(r.cover.path) : '',
      gallery(r).map((m) => imageUrl(m.path)).join(' '),
      day(r.created_at),
      day(r.updated_at),
    ]
      .map(cell)
      .join(';'),
  );
  // BOM UTF-8 : les accents s'affichent correctement dans Excel.
  const csv = '﻿' + [header.map(cell).join(';'), ...lines].join('\r\n');
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="projets-${stamp}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
