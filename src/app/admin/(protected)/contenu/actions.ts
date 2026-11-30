'use server';

import { FALLBACK, type AboutContent, type FaqContent, type HomeContent, type LegalContent, type ProcessContent } from '@/content/site';
import { logActivity } from '@/lib/activity';
import { requireAdmin } from '@/lib/auth';
import { revalidateSite } from '@/lib/revalidate';
import { createSessionClient } from '@/lib/supabase/server';

/*
 * Enregistrement des textes du site (onglets de « Contenu du site »).
 * Chaque texte est vérifié ici, puis le site public est remis à jour.
 */

type Result = { ok: true } | { ok: false; error: string };

export type PhotosInput = { home: { mediaId: string; alt: string }; about: { mediaId: string; alt: string } };
export type ContentInput = {
  home?: HomeContent;
  process?: ProcessContent;
  faq?: FaqContent;
  about?: AboutContent;
  legal?: LegalContent;
  photos?: PhotosInput;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

class Invalid extends Error {}
const no = (text: string): never => {
  throw new Invalid(text);
};
/** Texte nettoyé ; `label` sert au message d'erreur s'il est vide ou trop long. */
const txt = (v: unknown, max: number, label: string, required = true) => {
  const s = String(v ?? '').trim();
  if (required && !s) no(`${label} ne peut pas être vide.`);
  if (s.length > max) no(`${label} est trop long (${max} caractères au maximum).`);
  return s;
};

function cleanHome(h: HomeContent): HomeContent {
  const base = FALLBACK.home;
  if (!Array.isArray(h.services) || h.services.length !== base.services.length) no('Les services sont incomplets.');
  return {
    ...base,
    firstName: txt(h.firstName, 40, 'Le prénom'),
    lastName: txt(h.lastName, 40, 'Le nom'),
    roleParts: [txt(h.roleParts?.[0], 60, 'Le métier'), txt(h.roleParts?.[1], 60, 'Le métier', false)],
    tagline: txt(h.tagline, 300, "La phrase d'accroche"),
    primaryButton: txt(h.primaryButton, 40, 'Le lien projets'),
    secondaryButton: txt(h.secondaryButton, 40, 'Le lien contact'),
    services: base.services.map((s, i) => ({
      icon: s.icon,
      name: txt(h.services[i]?.name, 40, `Le nom du service n° ${i + 1}`),
      description: txt(h.services[i]?.description, 200, `La description du service n° ${i + 1}`),
    })),
  };
}

function cleanProcess(p: ProcessContent): ProcessContent {
  const base = FALLBACK.process;
  if (!Array.isArray(p.steps) || p.steps.length !== base.steps.length) no('Les étapes sont incomplètes.');
  return {
    title: base.title,
    intro: txt(p.intro, 400, "L'introduction"),
    duration: txt(p.duration, 200, 'Le délai'),
    verified: !!p.verified,
    steps: base.steps.map((s, i) => {
      const title = String(p.steps[i]?.title ?? '').trim();
      const text = String(p.steps[i]?.text ?? '').trim();
      if (!title || !text) no(`Complète le titre et le texte de l'étape n° ${i + 1}.`);
      return { icon: s.icon, title: txt(title, 60, `Le titre de l'étape n° ${i + 1}`), text: txt(text, 400, `Le texte de l'étape n° ${i + 1}`) };
    }),
  };
}

function cleanFaq(f: FaqContent): FaqContent {
  const items = (Array.isArray(f.items) ? f.items : [])
    .map((q) => ({ question: String(q?.question ?? '').trim(), answer: String(q?.answer ?? '').trim() }))
    // Une ligne entièrement vide est simplement retirée (comme la maquette).
    .filter((q) => q.question || q.answer);
  const bad = items.findIndex((q) => !q.question || !q.answer);
  if (bad >= 0) no(`Complète la question et la réponse n° ${bad + 1}, ou supprime-la.`);
  if (items.length > 20) no('20 questions au maximum.');
  return {
    title: FALLBACK.faq.title,
    verified: !!f.verified,
    items: items.map((q, i) => ({ question: txt(q.question, 200, `La question n° ${i + 1}`), answer: txt(q.answer, 1000, `La réponse n° ${i + 1}`) })),
  };
}

function cleanAbout(a: AboutContent): AboutContent {
  const base = FALLBACK.about;
  const paragraphs = (Array.isArray(a.paragraphs) ? a.paragraphs : []).map((p) => String(p ?? '').trim()).filter(Boolean);
  if (!paragraphs.length) no('La présentation ne peut pas être vide.');
  if (paragraphs.join('').length > 5000) no('La présentation est trop longue (5000 caractères au maximum).');
  if (!Array.isArray(a.skills) || a.skills.length !== base.skills.length) no('Les compétences sont incomplètes.');
  const tools = Array.isArray(a.tools) ? a.tools : [];
  if (!tools.length) no('Garde au moins un outil.');
  if (tools.length > 8) no('8 outils au maximum.');
  return {
    ...base,
    paragraphs,
    skills: base.skills.map((s, i) => {
      const tags = (a.skills[i]?.tags ?? []).map((t) => txt(t, 40, 'Une compétence')).filter(Boolean);
      if (tags.length > 12) no('12 compétences au maximum par carte.');
      return { icon: s.icon, title: txt(a.skills[i]?.title, 60, `Le titre de la carte n° ${i + 1}`), tags };
    }),
    tools: tools.map((t, i) => ({
      abbr: txt(t?.abbr, 3, `L'abréviation de l'outil n° ${i + 1}`),
      name: txt(t?.name, 40, `Le nom de l'outil n° ${i + 1}`),
      use: txt(t?.use, 80, `L'usage de l'outil n° ${i + 1}`),
    })),
  };
}

function cleanLegal(l: LegalContent): LegalContent {
  const sections = (Array.isArray(l.sections) ? l.sections : [])
    .map((s) => ({
      title: String(s?.title ?? '').trim(),
      paragraphs: (Array.isArray(s?.paragraphs) ? s.paragraphs : []).map((p) => String(p ?? '').trim()).filter(Boolean),
    }))
    // Une rubrique entièrement vide est simplement retirée.
    .filter((s) => s.title || s.paragraphs.length);
  if (!sections.length) no('Garde au moins une rubrique dans les mentions légales.');
  if (sections.length > 20) no('20 rubriques au maximum.');
  const bad = sections.findIndex((s) => !s.title || !s.paragraphs.length);
  if (bad >= 0) no(`Complète le titre et le texte de la rubrique n° ${bad + 1}, ou supprime-la.`);
  return {
    title: FALLBACK.legal.title,
    verified: !!l.verified,
    sections: sections.map((s, i) => ({
      title: txt(s.title, 100, `Le titre de la rubrique n° ${i + 1}`),
      paragraphs: s.paragraphs.map((p) => txt(p, 3000, `Un paragraphe de la rubrique n° ${i + 1}`)),
    })),
  };
}

export async function saveSiteContent(input: ContentInput): Promise<Result> {
  await requireAdmin();
  // Chaque ligne précise « verified » : un envoi groupé met à vide les colonnes absentes.
  const rows: { key: string; value: object; verified: boolean }[] = [];
  try {
    if (input.home) rows.push({ key: 'home', value: cleanHome(input.home), verified: false });
    if (input.process) {
      const { verified, ...value } = cleanProcess(input.process);
      rows.push({ key: 'process', value, verified });
    }
    if (input.faq) {
      const { verified, ...value } = cleanFaq(input.faq);
      rows.push({ key: 'faq', value, verified });
    }
    if (input.about) rows.push({ key: 'about', value: cleanAbout(input.about), verified: false });
    if (input.legal) {
      const { verified, ...value } = cleanLegal(input.legal);
      rows.push({ key: 'legal', value, verified });
    }
    if (input.photos) {
      const { home, about } = input.photos;
      if (!UUID.test(home?.mediaId) || !UUID.test(about?.mediaId)) no('Choisis une photo.');
      rows.push({
        key: 'photos',
        value: {
          home: { mediaId: home.mediaId, alt: txt(home.alt, 300, 'La description de la photo', false) },
          about: { mediaId: about.mediaId, alt: txt(about.alt, 300, 'La description de la photo', false) },
        },
        verified: false,
      });
    }
  } catch (e) {
    if (e instanceof Invalid) return { ok: false, error: e.message };
    throw e;
  }
  if (!rows.length) return { ok: true };

  const sb = await createSessionClient();
  const { error } = await sb.from('site_content').upsert(rows, { onConflict: 'key' });
  if (error) return { ok: false, error: "L'enregistrement n'a pas pu se faire. Réessaie dans un instant." };
  await logActivity(sb, 'Contenu du site mis à jour');
  revalidateSite();
  return { ok: true };
}
