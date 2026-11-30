'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import type { AdminCategory, AdminMedia, AdminProject } from '@/lib/admin-data';
import { dateLabel } from '@/lib/format';
import { AdminIcon } from '../../AdminIcon';
import { Head } from '../Head';
import { Modal, useUI } from '../ui';
import {
  addCategory,
  deleteCategory,
  deleteProjectForever,
  duplicateProject,
  renameCategory,
  reorderCategories,
  reorderProjects,
  restoreProject,
  setFeatured,
  setPublished,
  trashProject,
} from './actions';

type Tab = 'liste' | 'categories' | 'corbeille';
type Props = { projects: AdminProject[]; categories: AdminCategory[]; media: AdminMedia[]; tab: Tab };

const MAX_FEATURED = 4;
const FEATURED_FULL = "4 projets maximum sur l'accueil : retire d'abord une étoile";

/* Écran Projets (maquette : onglets Liste des projets, Catégories, Corbeille). */
export function ProjectsScreen(props: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(props.tab);
  const [exporting, setExporting] = useState(false);
  const live = props.projects.filter((p) => !p.deletedAt);
  const trash = props.projects.filter((p) => p.deletedAt).sort((a, b) => (b.deletedAt! > a.deletedAt! ? 1 : -1));

  const select = (t: Tab) => {
    setTab(t);
    router.replace(t === 'liste' ? '/admin/projets' : `/admin/projets?onglet=${t}`, { scroll: false });
  };

  const sub =
    tab === 'categories'
      ? 'Les filtres de la page Réalisations suivent cet ordre.'
      : tab === 'corbeille'
        ? 'Les projets supprimés restent 30 jours dans la corbeille, puis sont effacés.'
        : `${live.length} projet${live.length > 1 ? 's' : ''}. Fais glisser une ligne (ou utilise les flèches sur téléphone) pour changer l'ordre sur le site.`;

  return (
    <>
      <Head title="Projets" sub={sub}>
        {tab === 'liste' ? (
          <>
            <button className="btn" type="button" onClick={() => setExporting(true)}>
              <AdminIcon name="down" />
              Exporter
            </button>
            <Link className="btn p" href="/admin/projets/nouveau">
              <AdminIcon name="plus" />
              Ajouter un projet
            </Link>
          </>
        ) : null}
      </Head>
      <Modal open={exporting} onClose={() => setExporting(false)}>
        <div className="line" style={{ marginBottom: 6 }}>
          <h2 style={{ margin: 0 }}>Exporter les projets</h2>
          <button type="button" className="icb" aria-label="Fermer" onClick={() => setExporting(false)}>
            <AdminIcon name="x" />
          </button>
        </div>
        <p className="sub" style={{ margin: '0 0 16px', fontSize: 13 }}>
          Tous tes projets, y compris les brouillons et la corbeille. Les images restent en ligne : le fichier contient leurs adresses.
        </p>
        <div style={{ display: 'grid', gap: 10 }}>
          <a className="btn p" href="/admin/projets/export?format=csv" download onClick={() => setExporting(false)} style={{ justifyContent: 'center' }}>
            Tableur (Excel, Google Sheets)
          </a>
          <p className="sub" style={{ margin: '-4px 0 6px', fontSize: 12 }}>
            Un projet par ligne : titre, statut, catégories, date, textes, liens. Pour relire ou partager la liste.
          </p>
          <a className="btn" href="/admin/projets/export?format=json" download onClick={() => setExporting(false)} style={{ justifyContent: 'center' }}>
            Sauvegarde complète
          </a>
          <p className="sub" style={{ margin: '-4px 0 0', fontSize: 12 }}>
            Toutes les données des projets et des catégories, à garder en lieu sûr (par exemple dans ton Google Drive).
          </p>
        </div>
      </Modal>
      <div className="tabs" role="tablist">
        {(
          [
            ['liste', 'Liste des projets'],
            ['categories', 'Catégories'],
            ['corbeille', `Corbeille (${trash.length})`],
          ] as [Tab, string][]
        ).map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : undefined} onClick={() => select(k)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'liste' ? <ProjectList projects={live} categories={props.categories} media={props.media} /> : null}
      {tab === 'categories' ? <Categories categories={props.categories} projects={props.projects} /> : null}
      {tab === 'corbeille' ? <Trash projects={trash} media={props.media} /> : null}
    </>
  );
}

/* Petite vignette de la couverture (ou un emplacement vide). */
function Thumb({ media }: { media?: AdminMedia }) {
  if (!media) return <span className="thumb" style={{ width: 64, height: 42, borderRadius: 6, background: 'var(--s2)', display: 'block' }} aria-hidden="true" />;
  return <Image src={media.src} alt="" width={128} height={84} sizes="64px" />;
}

/* ---------- Liste des projets ---------- */

function ProjectList({ projects, categories, media }: { projects: AdminProject[]; categories: AdminCategory[]; media: AdminMedia[] }) {
  const router = useRouter();
  const { toast } = useUI();
  const [list, setList] = useState(projects);
  const [q, setQ] = useState('');
  const [fc, setFc] = useState('');
  const [fs, setFs] = useState('');
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);

  useEffect(() => setList(projects), [projects]);

  const mediaById = useMemo(() => new Map(media.map((m) => [m.id, m])), [media]);
  const catName = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const cats = (p: AdminProject) =>
    p.categoryIds
      .map((id) => catName.get(id))
      .filter((c): c is AdminCategory => !!c)
      .sort((a, b) => a.position - b.position)
      .map((c) => c.name)
      .join(' · ');

  const shown = list.filter(
    (p) =>
      (!q || p.title.toLowerCase().includes(q.trim().toLowerCase())) &&
      (!fc || p.categoryIds.includes(fc)) &&
      (!fs || (fs === 'pub') === p.published),
  );

  const patch = (id: string, change: Partial<AdminProject>) => setList((l) => l.map((p) => (p.id === id ? { ...p, ...change } : p)));
  const done = () => router.refresh();

  /** Exécute une action ; en cas d'échec, annule le changement affiché et explique pourquoi. */
  const attempt = async (action: () => Promise<{ ok: boolean; error?: string }>, revert: () => void) => {
    const r = await action();
    if (!r.ok) {
      revert();
      toast(r.error ?? 'Une erreur est survenue.');
      return false;
    }
    done();
    return true;
  };

  const togglePublish = async (p: AdminProject) => {
    const next = !p.published;
    if (next && !p.coverId) return toast('Choisis une image de couverture avant de publier ce projet');
    patch(p.id, { published: next });
    if (await attempt(() => setPublished(p.id, next), () => patch(p.id, { published: p.published })))
      toast(`« ${p.title} » ${next ? 'publié' : 'passé en brouillon'}`, {
        undo: async () => {
          patch(p.id, { published: p.published });
          await attempt(() => setPublished(p.id, p.published), () => patch(p.id, { published: next }));
        },
      });
  };

  const toggleFeatured = async (p: AdminProject) => {
    const next = !p.featured;
    if (next && list.filter((x) => x.featured).length >= MAX_FEATURED) return toast(FEATURED_FULL);
    patch(p.id, { featured: next });
    if (await attempt(() => setFeatured(p.id, next), () => patch(p.id, { featured: p.featured })))
      toast(`« ${p.title} » ${next ? 'mis en avant' : "retiré de l'accueil"}`, {
        undo: async () => {
          patch(p.id, { featured: p.featured });
          await attempt(() => setFeatured(p.id, p.featured), () => patch(p.id, { featured: next }));
        },
      });
  };

  const duplicate = async (p: AdminProject) => {
    const r = await duplicateProject(p.id);
    if (!r.ok) return toast(r.error);
    done();
    toast(`« ${p.title} » dupliqué en brouillon`, {
      undo: async () => {
        const d = await deleteProjectForever(r.id);
        if (!d.ok) toast(d.error);
        done();
      },
    });
  };

  const toTrash = async (p: AdminProject) => {
    const before = list;
    setList((l) => l.filter((x) => x.id !== p.id));
    if (await attempt(() => trashProject(p.id), () => setList(before)))
      toast(`« ${p.title} » mis à la corbeille`, {
        undo: async () => {
          setList(before);
          await attempt(() => restoreProject(p.id, { featured: p.featured }), () => setList((l) => l.filter((x) => x.id !== p.id)));
        },
      });
  };

  const saveOrder = async (next: AdminProject[], before: AdminProject[]) => {
    setList(next);
    if (await attempt(() => reorderProjects(next.map((p) => p.id)), () => setList(before)))
      toast('Ordre des projets modifié', {
        undo: async () => {
          setList(before);
          await attempt(() => reorderProjects(before.map((p) => p.id)), () => setList(next));
        },
      });
  };

  const move = (p: AdminProject, d: number) => {
    const i = list.indexOf(p);
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    next.splice(i, 1);
    next.splice(j, 0, p);
    void saveOrder(next, list);
  };

  const drop = (target: AdminProject) => {
    const a = list.find((p) => p.id === drag);
    setDrag(null);
    setOver(null);
    if (!a || a.id === target.id) return;
    const next = list.filter((p) => p.id !== a.id);
    next.splice(next.indexOf(target), 0, a);
    void saveOrder(next, list);
  };

  return (
    <>
      <div className="tb">
        <input placeholder="Rechercher un projet" aria-label="Rechercher un projet" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Catégorie" value={fc} onChange={(e) => setFc(e.target.value)}>
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select aria-label="Statut" value={fs} onChange={(e) => setFs(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="pub">Publiés</option>
          <option value="brou">Brouillons</option>
        </select>
      </div>
      <div className="list" id="list">
        {shown.length ? (
          shown.map((p) => {
            const i = list.indexOf(p);
            return (
              <div
                key={p.id}
                className={`row${drag === p.id ? ' drag' : ''}${over === p.id && drag !== p.id ? ' over' : ''}`}
                draggable
                onDragStart={(e) => {
                  setDrag(p.id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragEnd={() => {
                  setDrag(null);
                  setOver(null);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(p.id);
                }}
                onDragLeave={() => setOver((o) => (o === p.id ? null : o))}
                onDrop={(e) => {
                  e.preventDefault();
                  drop(p);
                }}
              >
                <span className="grip" aria-hidden="true">
                  ⋮⋮
                </span>
                <Thumb media={p.coverId ? mediaById.get(p.coverId) : undefined} />
                <div className="t">
                  <b>{p.title}</b>
                  <span>
                    {dateLabel({ month: p.month, year: p.year, year_end: p.yearEnd })}
                    {p.published ? '' : ' · Brouillon'}
                  </span>
                </div>
                <span className="c" style={{ color: 'var(--mute)', fontSize: 13 }}>
                  {cats(p)}
                </span>
                <span className="st">
                  <button type="button" className={`pill ${p.published ? 'pub' : 'brou'}`} onClick={() => togglePublish(p)} title={p.published ? 'Passer en brouillon' : 'Publier'}>
                    <i />
                    {p.published ? 'Publié' : 'Brouillon'}
                  </button>
                </span>
                <button
                  type="button"
                  className={`star${p.featured ? ' on' : ''}`}
                  onClick={() => toggleFeatured(p)}
                  title="Mettre en avant sur l'accueil"
                  aria-label={p.featured ? `Retirer « ${p.title} » de l'accueil` : `Mettre « ${p.title} » en avant sur l'accueil`}
                  aria-pressed={p.featured}
                >
                  <AdminIcon name="star" />
                </button>
                <div className="acts">
                  <button type="button" className="icb mob" disabled={i <= 0} aria-label="Monter" onClick={() => move(p, -1)}>
                    <AdminIcon name="up" />
                  </button>
                  <button type="button" className="icb mob" disabled={i >= list.length - 1} aria-label="Descendre" onClick={() => move(p, 1)}>
                    <AdminIcon name="down" />
                  </button>
                  <Link className="icb" href={`/admin/projets/${p.id}`} title="Modifier" aria-label={`Modifier « ${p.title} »`}>
                    <AdminIcon name="edit" />
                  </Link>
                  <button type="button" className="icb" title="Dupliquer" aria-label={`Dupliquer « ${p.title} »`} onClick={() => duplicate(p)}>
                    <AdminIcon name="copy" />
                  </button>
                  <button type="button" className="icb" title="Mettre à la corbeille" aria-label={`Mettre « ${p.title} » à la corbeille`} onClick={() => toTrash(p)}>
                    <AdminIcon name="trash" />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <p style={{ padding: 30, textAlign: 'center', color: 'var(--mute)', margin: 0 }}>
            {list.length ? 'Aucun projet ne correspond à ta recherche.' : "Aucun projet pour l'instant."}
          </p>
        )}
      </div>
    </>
  );
}

/* ---------- Catégories ---------- */

function Categories({ categories, projects }: { categories: AdminCategory[]; projects: AdminProject[] }) {
  const router = useRouter();
  const { toast } = useUI();
  const [list, setList] = useState(categories);
  const [names, setNames] = useState<Record<string, string>>({});
  const [newName, setNewName] = useState('');

  useEffect(() => {
    setList(categories);
    setNames({});
  }, [categories]);

  const count = (id: string) => projects.filter((p) => !p.deletedAt && p.categoryIds.includes(id));
  const usedAnywhere = (id: string) => projects.some((p) => p.categoryIds.includes(id));
  const exists = (name: string, exceptId?: string) => list.some((c) => c.id !== exceptId && c.name.trim().toLowerCase() === name.trim().toLowerCase());

  const rename = async (c: AdminCategory) => {
    const n = (names[c.id] ?? c.name).trim().replace(/\s+/g, ' ');
    if (n === c.name) return;
    if (!n) return setNames((x) => ({ ...x, [c.id]: c.name }));
    if (exists(n, c.id)) {
      setNames((x) => ({ ...x, [c.id]: c.name }));
      return toast('Cette catégorie existe déjà');
    }
    const r = await renameCategory(c.id, n);
    if (!r.ok) {
      setNames((x) => ({ ...x, [c.id]: c.name }));
      return toast(r.error);
    }
    toast(`Catégorie renommée en « ${n} »`);
    router.refresh();
  };

  const move = async (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const before = list;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    setList(next);
    const r = await reorderCategories(next.map((c) => c.id));
    if (!r.ok) {
      setList(before);
      return toast(r.error);
    }
    toast('Ordre des catégories modifié');
    router.refresh();
  };

  const remove = async (c: AdminCategory, i: number) => {
    if (usedAnywhere(c.id)) return toast("Déplace d'abord les projets de cette catégorie");
    const r = await deleteCategory(c.id);
    if (!r.ok) return toast(r.error);
    router.refresh();
    toast(`Catégorie « ${c.name} » supprimée`, {
      undo: async () => {
        const a = await addCategory(c.name, c.position);
        if (!a.ok) return toast(a.error);
        const order = list.map((x) => x.id);
        order.splice(i, 1, a.id);
        await reorderCategories(order);
        router.refresh();
      },
    });
  };

  const add = async () => {
    const v = newName.trim().replace(/\s+/g, ' ');
    if (!v) return;
    if (exists(v)) return toast('Cette catégorie existe déjà');
    const r = await addCategory(v);
    if (!r.ok) return toast(r.error);
    setNewName('');
    toast(`Catégorie « ${v} » ajoutée`);
    router.refresh();
  };

  return (
    <div className="card" style={{ maxWidth: 700 }}>
      {list.map((c, i) => {
        const all = count(c.id);
        const pub = all.filter((p) => p.published).length;
        return (
          <div key={c.id} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10, flexWrap: 'wrap' }}>
            <input
              aria-label={`Nom de la catégorie ${c.name}`}
              value={names[c.id] ?? c.name}
              onChange={(e) => setNames((x) => ({ ...x, [c.id]: e.target.value }))}
              onBlur={() => rename(c)}
              onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget as HTMLInputElement).blur()}
              style={{ flex: 1, minWidth: 160 }}
            />
            <span style={{ color: 'var(--mute)', fontSize: 13, width: 130 }}>
              {all.length} projet{all.length > 1 ? 's' : ''}
              {pub ? null : (
                <>
                  <br />
                  <span className="wn">Masquée sur le site</span>
                </>
              )}
            </span>
            <button type="button" className="icb" disabled={i === 0} title="Monter" aria-label={`Monter ${c.name}`} onClick={() => move(i, -1)}>
              <AdminIcon name="up" />
            </button>
            <button type="button" className="icb" disabled={i === list.length - 1} title="Descendre" aria-label={`Descendre ${c.name}`} onClick={() => move(i, 1)}>
              <AdminIcon name="down" />
            </button>
            <button type="button" className="icb" title="Supprimer" aria-label={`Supprimer ${c.name}`} onClick={() => remove(c, i)}>
              <AdminIcon name="trash" />
            </button>
          </div>
        );
      })}
      <form
        className="add"
        style={{ marginTop: 16 }}
        onSubmit={(e) => {
          e.preventDefault();
          void add();
        }}
      >
        <input placeholder="Nouvelle catégorie, par exemple Packaging" aria-label="Nouvelle catégorie" value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button className="btn" type="submit">
          <AdminIcon name="plus" />
          Ajouter
        </button>
      </form>
      <p className="sub" style={{ fontSize: 13, marginTop: 14 }}>
        Une catégorie sans projet publié est masquée automatiquement sur le site.
      </p>
    </div>
  );
}

/* ---------- Corbeille ---------- */

const DAY = 86400000;

function deletedLabel(iso: string): string {
  const d = new Date(iso);
  const days = Math.floor((Date.now() - d.getTime()) / DAY);
  const left = Math.max(0, 30 - days);
  const when = days <= 0 ? "Supprimé aujourd'hui" : days === 1 ? 'Supprimé hier' : `Supprimé le ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}`;
  const end = left === 0 ? 'effacement cette nuit' : `effacement dans ${left} jour${left > 1 ? 's' : ''}`;
  return `${when} · ${end}`;
}

function Trash({ projects, media }: { projects: AdminProject[]; media: AdminMedia[] }) {
  const router = useRouter();
  const { toast, confirm } = useUI();
  const mediaById = useMemo(() => new Map(media.map((m) => [m.id, m])), [media]);

  const restore = async (p: AdminProject) => {
    const r = await restoreProject(p.id);
    if (!r.ok) return toast(r.error);
    toast(`« ${p.title} » restauré`);
    router.refresh();
  };

  const destroy = async (p: AdminProject) => {
    const ok = await confirm({
      title: `Supprimer « ${p.title} » définitivement ?`,
      text: 'Le projet sera effacé pour de bon. Cette action ne peut pas être annulée.',
      yes: 'Supprimer définitivement',
      no: 'Annuler',
    });
    if (!ok) return;
    const r = await deleteProjectForever(p.id);
    if (!r.ok) return toast(r.error);
    toast(`« ${p.title} » supprimé définitivement`);
    router.refresh();
  };

  if (!projects.length)
    return (
      <div className="card" style={{ textAlign: 'center', color: 'var(--mute)' }}>
        La corbeille est vide.
      </div>
    );

  return (
    <div className="list">
      {projects.map((p) => (
        <div key={p.id} className="row trow">
          <Thumb media={p.coverId ? mediaById.get(p.coverId) : undefined} />
          <div className="t">
            <b>{p.title}</b>
            <span>{deletedLabel(p.deletedAt!)}</span>
          </div>
          <div className="acts">
            <button type="button" className="btn sm" onClick={() => restore(p)}>
              <AdminIcon name="undo" />
              Restaurer
            </button>
            <button type="button" className="btn sm d" onClick={() => destroy(p)}>
              Supprimer définitivement
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
