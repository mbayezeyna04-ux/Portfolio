/* Petits outils partagés par le site et le dashboard. */

export const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

export const PROJECT_TYPES = ['À préciser', 'Client réel', 'Projet personnel', "Projet d'école", 'Concept'] as const;

/** Date affichée d'un projet : « Mai 2026 », « 2025 · 2026 » ou « 2026 ». */
export function dateLabel(p: { month: number | null; year: number | null; year_end: number | null }): string {
  if (!p.year) return '';
  if (p.month) return `${MONTHS[p.month - 1]} ${p.year}`;
  if (p.year_end && p.year_end !== p.year) return `${p.year} · ${p.year_end}`;
  return String(p.year);
}

/** Adresse d'un projet à partir de son titre : « Pizza Teranga » donne « pizza-teranga ». */
export function slugify(title: string): string {
  const s = title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
  return s || 'projet';
}

/** Taille lisible : « 84 Ko », « 1,2 Mo ». */
export function fileSize(n: number | null | undefined): string {
  if (!n) return '';
  return n > 1048576 ? `${(n / 1048576).toFixed(1).replace('.', ',')} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`;
}
