'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { AdminTask, LinkOption } from '@/lib/admin-data';
import { AdminIcon } from '../AdminIcon';
import { Head } from './Head';
import { isLate, sortTasks, TaskDialog, TaskItem, today, useTasks } from './tasks';

type Featured = { id: string; title: string; categories: string; src: string | null; width: number; height: number };
type Props = {
  counts: { published: number; drafts: number; newMessages: number; images: number };
  newMessageNames: string[];
  tasks: AdminTask[];
  links: LinkOption[];
  log: { text: string; at: string }[];
  featured: Featured[];
};

const when = (iso: string) => {
  const d = new Date(iso);
  const day = d.toDateString() === new Date().toDateString() ? "Aujourd'hui" : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  return `${day}, ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
};

/* Tableau de bord (maquette : alerte, chiffres, Aujourd'hui, dernières modifications, projets mis en avant). */
export function DashboardScreen({ counts, newMessageNames, tasks: initial, links, log, featured }: Props) {
  const { tasks, editing, setEditing, toggle, save, remove } = useTasks(initial);
  const td = today();
  const late = sortTasks(tasks.filter(isLate));
  const todays = sortTasks(tasks.filter((t) => t.date === td));
  const n = counts.newMessages;

  return (
    <>
      <Head title="Bonjour Seynabou" sub="Voici où en est ton portfolio.">
        <Link className="btn p" href="/admin/projets/nouveau">
          <AdminIcon name="plus" />
          Ajouter un projet
        </Link>
      </Head>

      {n ? (
        <div className="alert">
          <b>
            <span className="bell">
              <AdminIcon name="bell" />
            </span>
            {n} nouveau{n > 1 ? 'x' : ''} message{n > 1 ? 's' : ''} : {newMessageNames.join(', ')}
          </b>
          <Link className="btn sm p" href="/admin/messages">
            Lire
          </Link>
        </div>
      ) : null}

      <div className="kpis">
        <div className="card">
          <b>{counts.published}</b>
          <span>Projets publiés</span>
        </div>
        <div className="card">
          <b>{counts.drafts}</b>
          <span>Brouillons</span>
        </div>
        <div className="card">
          <b>{n}</b>
          <span>Nouveaux messages</span>
        </div>
        <div className="card">
          <b>{counts.images}</b>
          <span>Images</span>
        </div>
      </div>

      <div className="two mb">
        <div className="card">
          <h2 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            Aujourd&apos;hui
            <Link className="btn sm" href="/admin/agenda">
              <AdminIcon name="cal" />
              Ouvrir l&apos;agenda
            </Link>
          </h2>
          {late.length + todays.length ? (
            <div className="tdl">
              {late.length ? (
                <>
                  <p className="lt">En retard</p>
                  {late.map((t) => (
                    <TaskItem key={t.id} task={t} late links={links} onToggle={() => toggle(t)} onOpen={() => setEditing(t)} />
                  ))}
                </>
              ) : null}
              {todays.map((t) => (
                <TaskItem key={t.id} task={t} links={links} onToggle={() => toggle(t)} onOpen={() => setEditing(t)} />
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--mute)', margin: 0 }}>Rien de prévu aujourd&apos;hui. Ajoute une tâche depuis l&apos;agenda.</p>
          )}
        </div>
        <div className="card">
          <h2>Dernières modifications</h2>
          {log.length ? (
            log.map((l, i) => (
              <p key={i} style={{ margin: '0 0 12px', fontSize: 14, color: 'var(--soft)' }}>
                {l.text}
                <br />
                <span style={{ fontSize: 12, color: 'var(--mute)' }}>{when(l.at)}</span>
              </p>
            ))
          ) : (
            <p style={{ margin: '0 0 12px', fontSize: 14, color: 'var(--mute)' }}>Tes prochaines modifications apparaîtront ici.</p>
          )}
          <Link className="btn sm" href="/admin/projets" style={{ marginTop: 6 }}>
            Gérer les projets
          </Link>
        </div>
      </div>

      <div className="card">
        <h2>Projets mis en avant sur l&apos;accueil</h2>
        {featured.length ? (
          <div className="grid3">
            {featured.map((p) => (
              <div key={p.id} className="med" style={{ cursor: 'default' }}>
                {p.src ? <Image src={p.src} alt="" width={p.width} height={p.height} sizes="220px" /> : null}
                <div>
                  <b>{p.title}</b>
                  <span>{p.categories}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--mute)', margin: 0, fontSize: 14 }}>
            Aucun projet mis en avant : tous les projets publiés défilent sur l&apos;accueil. Choisis-en jusqu&apos;à 4 avec l&apos;étoile, dans{' '}
            <Link href="/admin/projets" style={{ color: 'var(--acct)' }}>
              Projets
            </Link>
            .
          </p>
        )}
      </div>

      <TaskDialog task={editing} links={links} onClose={() => setEditing(null)} onSave={(next) => editing && save(editing, next)} onDelete={() => editing && remove(editing)} />
    </>
  );
}
