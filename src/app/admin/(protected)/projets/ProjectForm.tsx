'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { AdminCategory, AdminMedia, AdminProject } from '@/lib/admin-data';
import { dateLabel, MONTHS, PROJECT_TYPES } from '@/lib/format';
import { AdminIcon } from '../../AdminIcon';
import { Head } from '../Head';
import { Modal, useUI } from '../ui';
import { saveProject, type ProjectInput } from './actions';
import { BentoMaker } from './BentoMaker';

type Props = {
  project: AdminProject | null;
  categories: AdminCategory[];
  media: AdminMedia[];
  /** Nombre de projets déjà mis en avant, sans compter celui-ci. */
  featuredOthers: number;
};

type Draft = Omit<ProjectInput, 'id'>;

const blank = (): Draft => {
  const now = new Date();
  return {
    title: '',
    categoryIds: [],
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    yearEnd: null,
    type: 'À préciser',
    client: '',
    agencyCredit: false,
    context: '',
    work: '',
    coverId: null,
    galleryIds: [],
    published: false,
    featured: false,
  };
};

const fromProject = (p: AdminProject): Draft => ({
  title: p.title,
  categoryIds: p.categoryIds,
  month: p.month,
  year: p.year,
  yearEnd: p.yearEnd,
  type: p.type,
  client: p.client,
  agencyCredit: p.agencyCredit,
  context: p.context,
  work: p.work,
  coverId: p.coverId,
  galleryIds: p.galleryIds,
  published: p.published,
  featured: p.featured,
});

/* Formulaire de projet (maquette : écran « Nouveau projet » / « Modifier le projet »). */
export function ProjectForm({ project, categories, media, featuredOthers }: Props) {
  const router = useRouter();
  const { toast, setDirty, leave } = useUI();
  const [d, setD] = useState<Draft>(() => (project ? fromProject(project) : blank()));
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [bento, setBento] = useState(false);
  /* Couvertures bento créées pendant cette visite, en attendant que la liste des images se recharge. */
  const [added, setAdded] = useState<AdminMedia[]>([]);
  const titleRef = useRef<HTMLInputElement>(null);
  const isNew = !project;

  // Un nouveau projet compte comme « modifié » dès l'ouverture (comme la maquette).
  useEffect(() => {
    setDirty(isNew);
    return () => setDirty(false);
  }, [isNew, setDirty]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setD((x) => ({ ...x, [key]: value }));
    setDirty(true);
  };

  const allMedia = useMemo(() => [...added.filter((a) => !media.some((m) => m.id === a.id)), ...media], [added, media]);
  const mediaById = useMemo(() => new Map(allMedia.map((m) => [m.id, m])), [allMedia]);
  // Les photos de Seynabou (accueil, à propos) ne servent pas de visuels de projet.
  const pickable = allMedia.filter((m) => !m.usedBy.includes('Photos du site'));
  // Pour le bento : les images de la galerie du projet d'abord, puis les autres (sans les anciennes couvertures bento).
  const bentoImages = [
    ...d.galleryIds.map((id) => mediaById.get(id)).filter((m): m is AdminMedia => !!m),
    ...pickable.filter((m) => !d.galleryIds.includes(m.id) && !m.name.startsWith('couverture-bento-')),
  ];
  const cover = d.coverId ? mediaById.get(d.coverId) : undefined;
  const sortedCats = [...categories].sort((a, b) => a.position - b.position);
  const catLabel = sortedCats
    .filter((c) => d.categoryIds.includes(c.id))
    .map((c) => c.name)
    .join(' · ');
  const date = dateLabel({ month: d.month, year: d.year, year_end: d.yearEnd });

  const thisYear = new Date().getFullYear();
  const years = [...new Set([...Array.from({ length: thisYear + 2 - 2020 }, (_, i) => 2020 + i), ...(d.year ? [d.year] : []), ...(d.yearEnd ? [d.yearEnd] : [])])].sort();

  const toggleCat = (id: string) => set('categoryIds', d.categoryIds.includes(id) ? d.categoryIds.filter((x) => x !== id) : [...d.categoryIds, id]);
  const moveImg = (i: number, j: number) => {
    const g = [...d.galleryIds];
    [g[i], g[j]] = [g[j], g[i]];
    set('galleryIds', g);
  };

  const save = async () => {
    if (!d.title.trim()) {
      toast('Donne un titre au projet');
      return titleRef.current?.focus();
    }
    if (!d.categoryIds.length) return toast('Choisis au moins une catégorie');
    if (d.published && !d.coverId) return toast('Choisis une image de couverture avant de publier ce projet');
    if (d.featured && !(project?.featured) && featuredOthers >= 4) return toast("4 projets maximum sur l'accueil : retire d'abord une étoile");
    setSaving(true);
    /* Si la page date d'une version précédente du site, l'enregistrement échoue : on le dit clairement. */
    const r = await saveProject({ ...d, id: project?.id }).catch(() => ({
      ok: false as const,
      error: "L'enregistrement n'a pas pu se faire. Actualise la page, puis réessaie.",
    }));
    setSaving(false);
    if (!r.ok) return toast(r.error);
    setDirty(false);
    toast(`Projet « ${d.title.trim()} » enregistré`);
    router.push('/admin/projets');
    router.refresh();
  };

  return (
    <>
      <Head title={isNew ? 'Nouveau projet' : project.title || 'Projet'} sub={isNew ? 'Remplis les informations, puis publie ou garde en brouillon.' : 'Modifier le projet'}>
        <button className="btn" type="button" onClick={() => leave(() => router.push('/admin/projets'))}>
          Annuler
        </button>
        <button className="btn" type="button" onClick={() => setPreview(true)}>
          <AdminIcon name="eye" />
          Aperçu
        </button>
        <button className="btn p" type="button" onClick={save} disabled={saving}>
          {saving ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </Head>

      <div className="form">
        <div>
          <div className="card mb">
            <div className="f">
              <label htmlFor="et">Titre</label>
              <input id="et" ref={titleRef} value={d.title} placeholder="Nom du projet" maxLength={120} onChange={(e) => set('title', e.target.value)} />
            </div>
            <fieldset className="f" style={{ border: 0, padding: 0, margin: '0 0 16px' }}>
              <legend style={{ fontSize: 13, color: 'var(--mute)', marginBottom: 6, padding: 0 }}>Catégories (une ou plusieurs)</legend>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 18px' }}>
                {sortedCats.map((c) => (
                  <label className="chk" key={c.id}>
                    <input type="checkbox" checked={d.categoryIds.includes(c.id)} onChange={() => toggleCat(c.id)} />
                    {c.name}
                  </label>
                ))}
                {sortedCats.length ? null : (
                  <p className="empty">
                    Aucune catégorie. Ajoute-en dans l&apos;onglet <Link href="/admin/projets?onglet=categories">Catégories</Link>.
                  </p>
                )}
              </div>
            </fieldset>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 12 }}>
              <div className="f">
                <label htmlFor="em">Mois</label>
                <select id="em" value={d.month ?? ''} onChange={(e) => set('month', e.target.value ? +e.target.value : null)}>
                  <option value="">Sans mois</option>
                  {MONTHS.map((m, i) => (
                    <option key={m} value={i + 1}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div className="f">
                <label htmlFor="ey">Année</label>
                <select id="ey" value={d.year ?? ''} onChange={(e) => set('year', e.target.value ? +e.target.value : null)}>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
              <div className="f">
                <label htmlFor="eye">Jusqu&apos;à (facultatif)</label>
                <select id="eye" value={d.yearEnd ?? ''} onChange={(e) => set('yearEnd', e.target.value ? +e.target.value : null)}>
                  <option value="">Aucune</option>
                  {years
                    .filter((y) => d.year && y > d.year)
                    .map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12 }}>
              <div className="f">
                <label htmlFor="ety">Type de projet</label>
                <select id="ety" value={d.type} onChange={(e) => set('type', e.target.value)}>
                  {PROJECT_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="f">
                <label htmlFor="ecl">Nom du client (facultatif)</label>
                <input id="ecl" value={d.client} maxLength={120} onChange={(e) => set('client', e.target.value)} />
              </div>
            </div>
            <label className="chk" style={{ margin: '0 0 16px' }}>
              <input type="checkbox" checked={d.agencyCredit} onChange={(e) => set('agencyCredit', e.target.checked)} />
              Réalisé au sein du Label des Créatifs (mention discrète sur la page du projet)
            </label>
            <div className="f">
              <label htmlFor="ex1">Contexte</label>
              <textarea id="ex1" value={d.context} maxLength={5000} onChange={(e) => set('context', e.target.value)} />
            </div>
            <div className="f" style={{ margin: 0 }}>
              <label htmlFor="ex2">Approche créative</label>
              <textarea id="ex2" value={d.work} maxLength={5000} onChange={(e) => set('work', e.target.value)} />
            </div>
          </div>

          <div className="card mb">
            <div className="line" style={{ marginBottom: 12 }}>
              <h2 style={{ margin: 0 }}>Image de couverture</h2>
              <button type="button" className="btn" onClick={() => setBento(true)} disabled={!pickable.length}>
                <AdminIcon name="grid" />
                Créer une couverture bento
              </button>
            </div>
            {pickable.length ? (
              <div className="pick" role="radiogroup" aria-label="Image de couverture">
                {pickable.map((m) => (
                  <button key={m.id} type="button" role="radio" aria-checked={m.id === d.coverId} aria-label={m.alt || m.name} onClick={() => set('coverId', m.id)}>
                    <Image src={m.src} alt="" width={176} height={120} sizes="88px" className={m.id === d.coverId ? 'sel' : undefined} />
                  </button>
                ))}
              </div>
            ) : (
              <p className="empty">
                Aucune image pour l&apos;instant. Ajoute-en dans la <Link href="/admin/medias">Médiathèque</Link>.
              </p>
            )}
          </div>

          <div className="card mb">
            <h2>Galerie du projet</h2>
            <p className="sub" style={{ margin: '-8px 0 12px', fontSize: 13 }}>
              Les images affichées sous les textes, dans cet ordre.
            </p>
            {d.galleryIds.length ? (
              <div className="gl">
                {d.galleryIds.map((id, i) => {
                  const m = mediaById.get(id);
                  return (
                    <figure key={id}>
                      {m ? <Image src={m.src} alt="" width={240} height={160} sizes="120px" /> : null}
                      <figcaption>
                        <button type="button" className="icb" disabled={i === 0} aria-label="Vers la gauche" onClick={() => moveImg(i, i - 1)}>
                          <AdminIcon name="left" />
                        </button>
                        <button type="button" className="icb" aria-label="Retirer" onClick={() => set('galleryIds', d.galleryIds.filter((x) => x !== id))}>
                          <AdminIcon name="x" />
                        </button>
                        <button type="button" className="icb" disabled={i === d.galleryIds.length - 1} aria-label="Vers la droite" onClick={() => moveImg(i, i + 1)}>
                          <AdminIcon name="right" />
                        </button>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            ) : (
              <p style={{ color: 'var(--mute)', fontSize: 14 }}>Aucune image dans la galerie pour l&apos;instant.</p>
            )}
            <label>Ajouter des images (clique pour ajouter)</label>
            <div className="pick">
              {pickable
                .filter((m) => !d.galleryIds.includes(m.id))
                .map((m) => (
                  <button key={m.id} type="button" aria-label={`Ajouter ${m.alt || m.name} à la galerie`} onClick={() => set('galleryIds', [...d.galleryIds, m.id])}>
                    <Image src={m.src} alt="" width={176} height={120} sizes="88px" />
                  </button>
                ))}
            </div>
          </div>

          <div className="card">
            <label className="chk">
              <input type="checkbox" checked={d.published} onChange={(e) => set('published', e.target.checked)} />
              Publié sur le site
            </label>
            <label className="chk">
              <input type="checkbox" checked={d.featured} onChange={(e) => set('featured', e.target.checked)} />
              Mettre en avant sur l&apos;accueil (4 au maximum)
            </label>
          </div>
        </div>

        <div style={{ position: 'sticky', top: 20 }}>
          <label>Carte sur la page Réalisations</label>
          <div className="preview">
            {cover ? <Image src={cover.src} alt="" width={cover.width} height={cover.height} sizes="(max-width:900px) 92vw, 420px" /> : <div style={{ aspectRatio: '1.55', background: 'var(--s2)' }} />}
            <div>
              <b>{d.title.trim() || 'Nom du projet'}</b>
              <span>{catLabel}</span>
            </div>
          </div>
        </div>
      </div>

      <BentoMaker
        open={bento}
        onClose={() => setBento(false)}
        title={d.title.trim()}
        images={bentoImages}
        onCreated={(m) => {
          setAdded((x) => [m, ...x]);
          set('coverId', m.id);
          router.refresh();
        }}
      />

      <Modal open={preview} onClose={() => setPreview(false)} wide>
        <div className="line" style={{ marginBottom: 14 }}>
          <h2 style={{ margin: 0 }}>Aperçu de la page projet</h2>
          <button type="button" className="icb" aria-label="Fermer" onClick={() => setPreview(false)}>
            <AdminIcon name="x" />
          </button>
        </div>
        <div className="pp">
          <h3>
            {d.title.trim() || 'Nom du projet'}
            <i />
          </h3>
          {cover ? <Image className="cv" src={cover.src} alt="" width={cover.width} height={cover.height} sizes="840px" /> : null}
          <div className="mt">
            <div>
              <span>Catégorie</span>
              {catLabel}
            </div>
            <div>
              <span>Date</span>
              {date}
            </div>
            <div>
              <span>{d.client ? 'Client' : 'Type'}</span>
              {d.client || d.type}
            </div>
          </div>
          <div className="tx">
            <div>
              <b>Contexte</b>
              <p>{d.context || '...'}</p>
            </div>
            <div>
              <b>Approche créative</b>
              <p>{d.work || '...'}</p>
            </div>
          </div>
          {d.galleryIds.length ? (
            <div className="gg">
              {d.galleryIds.map((id) => {
                const m = mediaById.get(id);
                return m ? <Image key={id} src={m.src} alt="" width={m.width} height={m.height} sizes="280px" /> : null;
              })}
            </div>
          ) : null}
        </div>
      </Modal>
    </>
  );
}
