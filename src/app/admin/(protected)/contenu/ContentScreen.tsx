'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { AdminContent } from '@/lib/admin-data';
import { AdminIcon } from '../../AdminIcon';
import { compressImage } from '../compress';
import { Head } from '../Head';
import { uploadMedia } from '../medias/actions';
import { useUI } from '../ui';
import { saveSiteContent } from './actions';

type Tab = 'accueil' | 'process' | 'faq' | 'apropos' | 'photos' | 'legal';
type Key = 'home' | 'process' | 'faq' | 'about' | 'photos' | 'legal';

const TABS: [Tab, string][] = [
  ['accueil', "Page d'accueil"],
  ['process', 'Comment je travaille'],
  ['faq', 'Questions fréquentes'],
  ['apropos', 'À propos'],
  ['photos', 'Photos'],
  ['legal', 'Mentions légales'],
];

const SUBS: Record<Tab, string> = {
  accueil: "Tout le contenu de l'accueil de ton site.",
  process: 'La section « Comment je travaille » de ton accueil.',
  faq: 'Les questions affichées à côté du formulaire, sur la page « Démarrer un projet ».',
  apropos: 'Ta présentation, tes compétences et tes outils.',
  photos: 'Tes photos, utilisées sur le site et dans ce dashboard.',
  legal: 'La page « Mentions légales », liée en bas de chaque page et sous le formulaire de contact.',
};

const num = (i: number) => String(i + 1).padStart(2, '0');

/* Bandeau « À vérifier avant la mise en ligne » (maquette). */
function Verify({ text }: { text: string }) {
  return (
    <div className="alert" style={{ background: 'color-mix(in srgb,var(--warn) 10%,var(--s1))', borderColor: 'color-mix(in srgb,var(--warn) 40%,transparent)' }}>
      <b>
        <span style={{ color: 'var(--warn)' }}>
          <AdminIcon name="bell" />
        </span>
        À vérifier avant la mise en ligne
      </b>
      <span style={{ color: 'var(--mute)', fontSize: 13, flexBasis: '100%' }}>{text}</span>
    </div>
  );
}

/* Écran Contenu du site (maquette : onglets, un seul bouton Enregistrer pour tous les onglets). */
export function ContentScreen({ content }: { content: AdminContent }) {
  const router = useRouter();
  const { toast, setDirty } = useUI();
  const [tab, setTab] = useState<Tab>('accueil');
  const [d, setD] = useState(content);
  const [changed, setChanged] = useState<Key[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<'' | 'home' | 'about'>('');
  const [newChip, setNewChip] = useState<Record<number, string>>({});
  const [aboutText, setAboutText] = useState(content.about.paragraphs.join('\n\n'));
  const [same, setSame] = useState(content.photos.home.src === content.photos.about.src);
  // Mentions légales : chaque rubrique est éditée comme un texte, paragraphes séparés par une ligne vide.
  const [legal, setLegal] = useState(content.legal.sections.map((s) => ({ title: s.title, text: s.paragraphs.join('\n\n') })));
  const [legalOk, setLegalOk] = useState(content.legal.verified);
  const updLegal = (fn: (l: typeof legal) => typeof legal) => {
    setLegal(fn);
    touch('legal');
  };

  useEffect(() => () => setDirty(false), [setDirty]);

  const touch = (k: Key) => {
    setChanged((c) => (c.includes(k) ? c : [...c, k]));
    setDirty(true);
  };
  const upd = <K extends Key>(k: K, fn: (v: AdminContent[K]) => AdminContent[K]) => {
    setD((x) => ({ ...x, [k]: fn(x[k]) }));
    touch(k);
  };

  const save = async () => {
    if (!changed.length) return toast('Aucune modification à enregistrer');
    setSaving(true);
    const about = { ...d.about, paragraphs: aboutText.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) };
    const r = await saveSiteContent({
      home: changed.includes('home') ? d.home : undefined,
      process: changed.includes('process') ? d.process : undefined,
      faq: changed.includes('faq') ? d.faq : undefined,
      about: changed.includes('about') ? about : undefined,
      legal: changed.includes('legal')
        ? {
            title: content.legal.title,
            verified: legalOk,
            sections: legal.map((s) => ({ title: s.title, paragraphs: s.text.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean) })),
          }
        : undefined,
      photos:
        changed.includes('photos') && d.photos.home.mediaId && d.photos.about.mediaId
          ? { home: { mediaId: d.photos.home.mediaId, alt: d.photos.home.alt }, about: { mediaId: d.photos.about.mediaId, alt: d.photos.about.alt } }
          : undefined,
    });
    setSaving(false);
    if (!r.ok) return toast(r.error);
    setChanged([]);
    setDirty(false);
    toast('Contenu du site mis à jour');
    router.refresh();
  };

  /* ----- Photos ----- */
  const changePhoto = async (slot: 'home' | 'about', file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast("Choisis un fichier d'image");
    setUploading(slot);
    try {
      const { blob, width, height } = await compressImage(file, { keepAlpha: true });
      const form = new FormData();
      form.append('file', blob, file.name);
      form.append('name', file.name.replace(/\.[^.]+$/, ''));
      form.append('width', String(width));
      form.append('height', String(height));
      const r = await uploadMedia(form);
      if (!r.ok) return toast(r.error);
      const next = { mediaId: r.id, alt: d.photos[slot].alt, src: URL.createObjectURL(blob), width, height };
      upd('photos', (p) => (same ? { home: { ...next, alt: p.home.alt }, about: { ...next, alt: p.about.alt } } : { ...p, [slot]: next }));
      toast('Nouvelle photo prête : clique sur Enregistrer pour la mettre en ligne');
    } catch {
      toast("La photo n'a pas pu être lue");
    } finally {
      setUploading('');
    }
  };

  const saveBtn = (
    <button className="btn p" type="button" onClick={save} disabled={saving}>
      {saving ? 'Enregistrement...' : 'Enregistrer'}
    </button>
  );

  const h = d.home;
  const pr = d.process;
  const fq = d.faq;
  const ab = d.about;

  return (
    <>
      <Head title="Contenu du site" sub={SUBS[tab]}>
        {saveBtn}
      </Head>
      <div className="tabs" role="tablist">
        {TABS.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : undefined} onClick={() => setTab(k)}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'accueil' ? (
        <div className="form">
          <div>
            <div className="card mb">
              <h2>Écran d&apos;ouverture</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 10 }}>
                <div className="f">
                  <label htmlFor="h1">Prénom</label>
                  <input id="h1" value={h.firstName} maxLength={40} onChange={(e) => upd('home', (x) => ({ ...x, firstName: e.target.value }))} />
                </div>
                <div className="f">
                  <label htmlFor="h2">Nom</label>
                  <input id="h2" value={h.lastName} maxLength={40} onChange={(e) => upd('home', (x) => ({ ...x, lastName: e.target.value }))} />
                </div>
                <div className="f">
                  <label htmlFor="h3">Métier (sous le nom)</label>
                  <input
                    id="h3"
                    value={h.roleParts.filter(Boolean).join(' | ')}
                    maxLength={120}
                    onChange={(e) => {
                      const [a, ...rest] = e.target.value.split('|');
                      upd('home', (x) => ({ ...x, roleParts: [a.trim(), rest.join('|').trim()] as [string, string] }));
                    }}
                  />
                </div>
              </div>
              <div className="f">
                <label htmlFor="hl">Phrase d&apos;accroche</label>
                <textarea id="hl" style={{ minHeight: 70 }} value={h.tagline} maxLength={300} onChange={(e) => upd('home', (x) => ({ ...x, tagline: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 10 }}>
                <div className="f">
                  <label htmlFor="hb1">Lien projets</label>
                  <input id="hb1" value={h.primaryButton} maxLength={40} onChange={(e) => upd('home', (x) => ({ ...x, primaryButton: e.target.value }))} />
                </div>
                <div className="f">
                  <label htmlFor="hb2">Lien contact (mène au formulaire)</label>
                  <input id="hb2" value={h.secondaryButton} maxLength={40} onChange={(e) => upd('home', (x) => ({ ...x, secondaryButton: e.target.value }))} />
                </div>
              </div>
            </div>
            <div className="card">
              <h2>Services</h2>
              {h.services.map((s, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,.7fr) minmax(0,1.3fr)', gap: 10 }}>
                  <div className="f">
                    <input
                      aria-label={`Nom du service ${i + 1}`}
                      value={s.name}
                      maxLength={40}
                      onChange={(e) => upd('home', (x) => ({ ...x, services: x.services.map((y, j) => (j === i ? { ...y, name: e.target.value } : y)) }))}
                    />
                  </div>
                  <div className="f">
                    <input
                      aria-label={`Description du service ${i + 1}`}
                      value={s.description}
                      maxLength={200}
                      onChange={(e) => upd('home', (x) => ({ ...x, services: x.services.map((y, j) => (j === i ? { ...y, description: e.target.value } : y)) }))}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ position: 'sticky', top: 20 }}>
            <label>Aperçu en direct</label>
            <div className="mini">
              <div>
                <h3>
                  {h.firstName}
                  <br />
                  {h.lastName}
                </h3>
                <p style={{ color: '#ddd', fontSize: 12, margin: '8px 0 0' }}>{h.roleParts.filter(Boolean).join(' | ')}</p>
                <p>{h.tagline}</p>
              </div>
              <Image src={d.photos.home.src} alt="" width={d.photos.home.width} height={d.photos.home.height} sizes="110px" unoptimized={d.photos.home.src.startsWith('blob:')} />
            </div>
            <p className="sub" style={{ fontSize: 13 }}>
              Les 4 projets phares se choisissent avec l&apos;étoile, dans Projets.
            </p>
          </div>
        </div>
      ) : null}

      {tab === 'process' ? (
        <>
          {pr.verified ? null : (
            <Verify text="Tes clients liront ces informations comme des engagements (déroulé, délai). Ce sont des valeurs de départ : corrige-les, puis coche la case en bas de page." />
          )}
          <div className="card mb">
            <h2>Introduction</h2>
            <div className="f">
              <label htmlFor="pi">Phrase sous le titre</label>
              <textarea id="pi" style={{ minHeight: 70 }} value={pr.intro} maxLength={400} onChange={(e) => upd('process', (x) => ({ ...x, intro: e.target.value }))} />
            </div>
            <div className="f" style={{ margin: 0 }}>
              <label htmlFor="pd">Délai (affiché sous l&apos;introduction)</label>
              <input id="pd" value={pr.duration} maxLength={200} onChange={(e) => upd('process', (x) => ({ ...x, duration: e.target.value }))} />
            </div>
          </div>
          <div className="card mb">
            <h2>Les étapes</h2>
            <p className="sub" style={{ margin: '-8px 0 14px', fontSize: 13 }}>
              Affichées en cartes empilées, valables pour tous tes travaux.
            </p>
            {pr.steps.map((s, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '34px minmax(0,.6fr) minmax(0,1.4fr)', gap: 10, marginBottom: 10, alignItems: 'start' }}>
                <span style={{ color: 'var(--mute)', fontWeight: 600, paddingTop: 10 }}>{num(i)}</span>
                <input
                  aria-label={`Titre de l'étape ${i + 1}`}
                  value={s.title}
                  maxLength={60}
                  onChange={(e) => upd('process', (x) => ({ ...x, steps: x.steps.map((y, j) => (j === i ? { ...y, title: e.target.value } : y)) }))}
                />
                <textarea
                  aria-label={`Texte de l'étape ${i + 1}`}
                  style={{ minHeight: 64 }}
                  value={s.text}
                  maxLength={400}
                  onChange={(e) => upd('process', (x) => ({ ...x, steps: x.steps.map((y, j) => (j === i ? { ...y, text: e.target.value } : y)) }))}
                />
              </div>
            ))}
          </div>
          <label className="chk card" style={{ padding: '16px 20px' }}>
            <input type="checkbox" checked={pr.verified} onChange={(e) => upd('process', (x) => ({ ...x, verified: e.target.checked }))} />
            J&apos;ai vérifié ces informations, elles sont exactes
          </label>
        </>
      ) : null}

      {tab === 'faq' ? (
        <>
          {fq.verified ? null : (
            <Verify text="Tes clients liront ces réponses comme des engagements (délais, travail à distance, livrables). Ce sont des réponses de départ : corrige-les, puis coche la case en bas de page." />
          )}
          <div className="card mb">
            {fq.items.map((q, i) => (
              <div key={i} className="fqr">
                <div className="fqh">
                  <b>{num(i)}</b>
                  <div className="acts">
                    <button
                      type="button"
                      className="icb"
                      disabled={i === 0}
                      aria-label="Monter"
                      onClick={() =>
                        upd('faq', (x) => {
                          const items = [...x.items];
                          [items[i - 1], items[i]] = [items[i], items[i - 1]];
                          return { ...x, items };
                        })
                      }
                    >
                      <AdminIcon name="up" />
                    </button>
                    <button
                      type="button"
                      className="icb"
                      disabled={i === fq.items.length - 1}
                      aria-label="Descendre"
                      onClick={() =>
                        upd('faq', (x) => {
                          const items = [...x.items];
                          [items[i + 1], items[i]] = [items[i], items[i + 1]];
                          return { ...x, items };
                        })
                      }
                    >
                      <AdminIcon name="down" />
                    </button>
                    <button
                      type="button"
                      className="icb"
                      aria-label="Supprimer la question"
                      onClick={() => {
                        const removed = fq.items[i];
                        upd('faq', (x) => ({ ...x, items: x.items.filter((_, j) => j !== i) }));
                        toast('Question supprimée', {
                          undo: () =>
                            upd('faq', (x) => {
                              const items = [...x.items];
                              items.splice(i, 0, removed);
                              return { ...x, items };
                            }),
                        });
                      }}
                    >
                      <AdminIcon name="trash" />
                    </button>
                  </div>
                </div>
                <input
                  aria-label={`Question ${i + 1}`}
                  value={q.question}
                  maxLength={200}
                  onChange={(e) => upd('faq', (x) => ({ ...x, items: x.items.map((y, j) => (j === i ? { ...y, question: e.target.value } : y)) }))}
                />
                <textarea
                  aria-label={`Réponse ${i + 1}`}
                  style={{ minHeight: 64 }}
                  value={q.answer}
                  maxLength={1000}
                  onChange={(e) => upd('faq', (x) => ({ ...x, items: x.items.map((y, j) => (j === i ? { ...y, answer: e.target.value } : y)) }))}
                />
              </div>
            ))}
            <button
              type="button"
              className="btn"
              disabled={fq.items.length >= 20}
              onClick={() => {
                upd('faq', (x) => ({ ...x, items: [...x.items, { question: '', answer: '' }] }));
                setTimeout(() => {
                  const all = document.querySelectorAll<HTMLInputElement>('input[aria-label^="Question "]');
                  all[all.length - 1]?.focus();
                }, 30);
              }}
            >
              <AdminIcon name="plus" />
              Ajouter une question
            </button>
          </div>
          <label className="chk card" style={{ padding: '16px 20px' }}>
            <input type="checkbox" checked={fq.verified} onChange={(e) => upd('faq', (x) => ({ ...x, verified: e.target.checked }))} />
            J&apos;ai vérifié ces réponses, elles sont exactes
          </label>
        </>
      ) : null}

      {tab === 'apropos' ? (
        <>
          <div className="card mb">
            <h2>Présentation</h2>
            <textarea
              aria-label="Texte de présentation"
              style={{ minHeight: 220 }}
              value={aboutText}
              maxLength={5200}
              onChange={(e) => {
                setAboutText(e.target.value);
                touch('about');
              }}
            />
            <p className="sub" style={{ fontSize: 12, margin: '6px 0 0' }}>
              Laisse une ligne vide entre deux paragraphes.
            </p>
          </div>
          {ab.skills.map((s, i) => (
            <div className="card mb" key={i}>
              <div className="f">
                <label htmlFor={`sk${i}`}>Compétences : titre de la carte</label>
                <input
                  id={`sk${i}`}
                  value={s.title}
                  maxLength={60}
                  onChange={(e) => upd('about', (x) => ({ ...x, skills: x.skills.map((y, j) => (j === i ? { ...y, title: e.target.value } : y)) }))}
                />
              </div>
              <div className="chips">
                {s.tags.map((t, k) => (
                  <span className="chip" key={k}>
                    {t}
                    <button
                      type="button"
                      aria-label={`Retirer ${t}`}
                      onClick={() => upd('about', (x) => ({ ...x, skills: x.skills.map((y, j) => (j === i ? { ...y, tags: y.tags.filter((_, n) => n !== k) } : y)) }))}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <form
                className="add"
                onSubmit={(e) => {
                  e.preventDefault();
                  const v = (newChip[i] ?? '').trim();
                  if (!v) return;
                  upd('about', (x) => ({ ...x, skills: x.skills.map((y, j) => (j === i ? { ...y, tags: [...y.tags, v.slice(0, 40)] } : y)) }));
                  setNewChip((c) => ({ ...c, [i]: '' }));
                }}
              >
                <input placeholder="Ajouter une compétence" aria-label={`Ajouter une compétence à ${s.title}`} value={newChip[i] ?? ''} onChange={(e) => setNewChip((c) => ({ ...c, [i]: e.target.value }))} />
                <button className="btn" type="submit">
                  <AdminIcon name="plus" />
                  Ajouter
                </button>
              </form>
            </div>
          ))}
          <div className="card mb">
            <h2>Outils</h2>
            <p className="sub" style={{ margin: '-8px 0 14px', fontSize: 13 }}>
              Les tuiles qui se retournent : l&apos;abréviation sur la face avant, l&apos;usage au dos.
            </p>
            {ab.tools.map((t, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '64px minmax(0,.8fr) minmax(0,1.4fr) 34px', gap: 8, marginBottom: 10, alignItems: 'center' }}>
                <input aria-label={`Abréviation de l'outil ${i + 1}`} value={t.abbr} maxLength={3} onChange={(e) => upd('about', (x) => ({ ...x, tools: x.tools.map((y, j) => (j === i ? { ...y, abbr: e.target.value } : y)) }))} />
                <input aria-label={`Nom de l'outil ${i + 1}`} value={t.name} maxLength={40} onChange={(e) => upd('about', (x) => ({ ...x, tools: x.tools.map((y, j) => (j === i ? { ...y, name: e.target.value } : y)) }))} />
                <input aria-label={`Usage de l'outil ${i + 1}`} value={t.use} maxLength={80} onChange={(e) => upd('about', (x) => ({ ...x, tools: x.tools.map((y, j) => (j === i ? { ...y, use: e.target.value } : y)) }))} />
                <button type="button" className="icb" aria-label={`Retirer ${t.name}`} onClick={() => upd('about', (x) => ({ ...x, tools: x.tools.filter((_, j) => j !== i) }))}>
                  <AdminIcon name="trash" />
                </button>
              </div>
            ))}
            <button type="button" className="btn" disabled={ab.tools.length >= 8} onClick={() => upd('about', (x) => ({ ...x, tools: [...x.tools, { abbr: '', name: '', use: '' }] }))}>
              <AdminIcon name="plus" />
              Ajouter un outil
            </button>
          </div>
        </>
      ) : null}

      {tab === 'photos' ? (
        <>
          <label className="chk card mb" style={{ padding: '16px 20px' }}>
            <input
              type="checkbox"
              checked={same}
              onChange={(e) => {
                setSame(e.target.checked);
                if (e.target.checked) upd('photos', (p) => ({ ...p, about: { ...p.home, alt: p.about.alt } }));
              }}
            />
            Utiliser la même photo partout
          </label>
          {(['home', 'about'] as const)
            .filter((k) => k === 'home' || !same)
            .map((k) => {
              const p = d.photos[k];
              const title = k === 'home' ? (same ? 'Ta photo' : "Photo de l'accueil") : 'Photo de la page À propos';
              const sub =
                k === 'home'
                  ? same
                    ? "Affichée sur l'accueil et la page À propos. Une photo détourée (fond transparent) rend le mieux."
                    : "Affichée en grand à droite de l'écran d'ouverture. Une photo détourée rend le mieux."
                  : 'Affichée à côté de ta présentation.';
              return (
                <div className="card mb slot" key={k}>
                  <Image src={p.src} alt="" width={p.width} height={p.height} sizes="140px" unoptimized={p.src.startsWith('blob:')} />
                  <div>
                    <h2>{title}</h2>
                    <p className="sub" style={{ margin: '0 0 14px' }}>
                      {sub}
                    </p>
                    <label className="btn" htmlFor={`f-${k}`} aria-disabled={!!uploading}>
                      <AdminIcon name="img" />
                      {uploading === k ? 'Envoi en cours...' : 'Changer la photo'}
                      <input type="file" id={`f-${k}`} accept="image/*" hidden disabled={!!uploading} onChange={(e) => changePhoto(k, e.target.files?.[0])} />
                    </label>
                    {(same && k === 'home' ? (['home', 'about'] as const) : [k]).map((slot) => (
                      <div className="f" style={{ margin: '14px 0 0' }} key={slot}>
                        <label htmlFor={`alt-${slot}`}>Description {slot === 'home' ? "sur l'accueil" : 'sur la page À propos'} (pour Google et les personnes malvoyantes)</label>
                        <input
                          id={`alt-${slot}`}
                          value={d.photos[slot].alt}
                          maxLength={300}
                          onChange={(e) => upd('photos', (ph) => ({ ...ph, [slot]: { ...ph[slot], alt: e.target.value } }))}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
        </>
      ) : null}

      {tab === 'legal' ? (
        <>
          {legalOk ? null : (
            <Verify text="Ce texte engage ta responsabilité (données personnelles, hébergeur, propriété intellectuelle). Fais-le relire, corrige-le si besoin, puis coche la case en bas de page. La mention « Texte d'exemple » disparaîtra alors du site." />
          )}
          <div className="card mb">
            {legal.map((s, i) => (
              <div key={i} className="fqr">
                <div className="fqh">
                  <b>{num(i)}</b>
                  <div className="acts">
                    <button
                      type="button"
                      className="icb"
                      disabled={i === 0}
                      aria-label="Monter la rubrique"
                      onClick={() =>
                        updLegal((l) => {
                          const n = [...l];
                          [n[i - 1], n[i]] = [n[i], n[i - 1]];
                          return n;
                        })
                      }
                    >
                      <AdminIcon name="up" />
                    </button>
                    <button
                      type="button"
                      className="icb"
                      disabled={i === legal.length - 1}
                      aria-label="Descendre la rubrique"
                      onClick={() =>
                        updLegal((l) => {
                          const n = [...l];
                          [n[i + 1], n[i]] = [n[i], n[i + 1]];
                          return n;
                        })
                      }
                    >
                      <AdminIcon name="down" />
                    </button>
                    <button
                      type="button"
                      className="icb"
                      aria-label="Supprimer la rubrique"
                      onClick={() => {
                        const removed = legal[i];
                        updLegal((l) => l.filter((_, j) => j !== i));
                        toast('Rubrique supprimée', {
                          undo: () =>
                            updLegal((l) => {
                              const n = [...l];
                              n.splice(i, 0, removed);
                              return n;
                            }),
                        });
                      }}
                    >
                      <AdminIcon name="trash" />
                    </button>
                  </div>
                </div>
                <input
                  aria-label={`Titre de la rubrique ${i + 1}`}
                  value={s.title}
                  maxLength={100}
                  placeholder="Titre de la rubrique, par exemple Hébergement"
                  onChange={(e) => updLegal((l) => l.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
                />
                <textarea
                  aria-label={`Texte de la rubrique ${i + 1}`}
                  style={{ minHeight: 110 }}
                  value={s.text}
                  onChange={(e) => updLegal((l) => l.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))}
                />
              </div>
            ))}
            <button
              type="button"
              className="btn"
              disabled={legal.length >= 20}
              onClick={() => {
                updLegal((l) => [...l, { title: '', text: '' }]);
                setTimeout(() => {
                  const all = document.querySelectorAll<HTMLInputElement>('input[aria-label^="Titre de la rubrique "]');
                  all[all.length - 1]?.focus();
                }, 30);
              }}
            >
              <AdminIcon name="plus" />
              Ajouter une rubrique
            </button>
            <p className="sub" style={{ fontSize: 12, margin: '12px 0 0' }}>
              Dans chaque texte, laisse une ligne vide entre deux paragraphes.
            </p>
          </div>
          <label className="chk card" style={{ padding: '16px 20px' }}>
            <input
              type="checkbox"
              checked={legalOk}
              onChange={(e) => {
                setLegalOk(e.target.checked);
                touch('legal');
              }}
            />
            J&apos;ai fait vérifier ce texte, il est exact
          </label>
        </>
      ) : null}
    </>
  );
}
