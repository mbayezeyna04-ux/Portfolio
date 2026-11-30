'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { AdminTask, LinkOption, TaskTag } from '@/lib/admin-data';
import { AdminIcon } from '../AdminIcon';
import { deleteTask, restoreTask, setTaskDone, updateTask } from './agenda/actions';
import { Modal, useUI } from './ui';

/* Tâches de l'agenda, partagées par l'Agenda et le Tableau de bord (maquette : tkH, taskDlg). */

export const TAGS: Record<TaskTag, [string, string]> = {
  client: ['Projet client', '#00638E'],
  rdv: ['Rendez-vous', '#7c5cd6'],
  portfolio: ['Portfolio', '#2f9e6e'],
  perso: ['Personnel', '#c9862b'],
};

/* ---------- Dates (heure locale de l'ordinateur ou du téléphone) ---------- */

export const ds = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => ds(new Date());
export const parse = (d: string) => new Date(`${d}T12:00:00`);
export const addDays = (d: string, n: number) => {
  const x = parse(d);
  x.setDate(x.getDate() + n);
  return ds(x);
};
/** Lundi de la semaine. */
export const weekStart = (d: string) => {
  const x = parse(d);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return ds(x);
};
export const sortTasks = (a: AdminTask[]) => [...a].sort((x, y) => Number(x.done) - Number(y.done) || ((x.time || '99') < (y.time || '99') ? -1 : 1));
export const isLate = (t: AdminTask) => !t.done && t.date < today();

/* ---------- État partagé : tâches + actions (cocher, modifier, supprimer) ---------- */

export function useTasks(initial: AdminTask[]) {
  const router = useRouter();
  const { toast } = useUI();
  const [tasks, setTasks] = useState(initial);
  const [editing, setEditing] = useState<AdminTask | null>(null);
  useEffect(() => setTasks(initial), [initial]);

  const patch = (id: string, change: Partial<AdminTask>) => setTasks((l) => l.map((t) => (t.id === id ? { ...t, ...change } : t)));

  const toggle = async (t: AdminTask) => {
    const done = !t.done;
    patch(t.id, { done });
    const r = await setTaskDone(t.id, done);
    if (!r.ok) {
      patch(t.id, { done: t.done });
      return toast(r.error);
    }
    router.refresh();
    toast(done ? `« ${t.title} » terminée` : `« ${t.title} » rouverte`, {
      undo: async () => {
        patch(t.id, { done: t.done });
        await setTaskDone(t.id, t.done);
        router.refresh();
      },
    });
  };

  const save = async (t: AdminTask, next: AdminTask) => {
    const r = await updateTask(t.id, next);
    if (!r.ok) return toast(r.error);
    patch(t.id, next);
    setEditing(null);
    toast('Tâche enregistrée');
    router.refresh();
  };

  const remove = async (t: AdminTask) => {
    const r = await deleteTask(t.id);
    if (!r.ok) return toast(r.error);
    setTasks((l) => l.filter((x) => x.id !== t.id));
    setEditing(null);
    router.refresh();
    toast(`« ${t.title} » supprimée`, {
      undo: async () => {
        const back = await restoreTask(t.id, t);
        if (!back.ok) return toast(back.error);
        setTasks((l) => [...l, t]);
        router.refresh();
      },
    });
  };

  return { tasks, setTasks, editing, setEditing, toggle, save, remove, patch };
}

/* ---------- Une tâche ---------- */

export function TaskItem({
  task,
  late,
  links,
  onToggle,
  onOpen,
  draggable,
  onDragStart,
  onDragEnd,
}: {
  task: AdminTask;
  late?: boolean;
  links: LinkOption[];
  onToggle: () => void;
  onOpen: () => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
}) {
  const link = task.linkId ? links.find((l) => l.id === task.linkId)?.label.replace(/^(Projet|Message) : /, '') : '';
  const bits = [late ? `Prévue le ${parse(task.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}` : '', task.time, link].filter(Boolean);
  return (
    <div
      className={`tk${task.done ? ' done' : ''}${late ? ' late' : ''}`}
      style={{ '--tg': TAGS[task.tag]?.[1] ?? TAGS.client[1], cursor: draggable ? 'grab' : 'default' } as React.CSSProperties}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <input type="checkbox" checked={task.done} onChange={onToggle} aria-label={`Marquer « ${task.title} » comme ${task.done ? 'à faire' : 'faite'}`} />
      <button type="button" className="bd" onClick={onOpen}>
        {task.urgent ? (
          <span className="u" title="Urgent">
            <AdminIcon name="flag" />
          </span>
        ) : null}
        {task.title}
        {bits.length ? <span className="tm">{bits.join(' · ')}</span> : null}
      </button>
    </div>
  );
}

/* ---------- Fenêtre « Modifier la tâche » ---------- */

export function TaskDialog({
  task,
  links,
  onClose,
  onSave,
  onDelete,
}: {
  task: AdminTask | null;
  links: LinkOption[];
  onClose: () => void;
  onSave: (next: AdminTask) => void;
  onDelete: () => void;
}) {
  const { toast } = useUI();
  const [d, setD] = useState<AdminTask | null>(task);
  useEffect(() => setD(task), [task]);
  const set = <K extends keyof AdminTask>(k: K, v: AdminTask[K]) => setD((x) => (x ? { ...x, [k]: v } : x));
  const linkValue = d?.linkType && d.linkId ? `${d.linkType}:${d.linkId}` : '';

  return (
    <Modal open={!!task} onClose={onClose}>
      {d ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!d.title.trim()) return toast("La tâche a besoin d'un titre");
            onSave({ ...d, title: d.title.trim() });
          }}
        >
          <h2 style={{ marginTop: 0 }}>Modifier la tâche</h2>
          <div className="f">
            <label htmlFor="kt">Tâche</label>
            <input id="kt" value={d.title} maxLength={200} onChange={(e) => set('title', e.target.value)} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="f">
              <label htmlFor="kd">Jour</label>
              <input id="kd" type="date" value={d.date} required onChange={(e) => e.target.value && set('date', e.target.value)} />
            </div>
            <div className="f">
              <label htmlFor="kh">Heure (facultatif)</label>
              <input id="kh" type="time" value={d.time} onChange={(e) => set('time', e.target.value)} />
            </div>
          </div>
          <div className="f">
            <label htmlFor="kg">Étiquette</label>
            <select id="kg" value={d.tag} onChange={(e) => set('tag', e.target.value as TaskTag)}>
              {Object.entries(TAGS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v[0]}
                </option>
              ))}
            </select>
          </div>
          <label className="chk">
            <input type="checkbox" checked={d.urgent} onChange={(e) => set('urgent', e.target.checked)} />
            Urgente
          </label>
          <div className="f" style={{ marginTop: 10 }}>
            <label htmlFor="kl">Liée à (facultatif)</label>
            <select
              id="kl"
              value={linkValue}
              onChange={(e) => {
                const [type, id] = e.target.value.split(':');
                setD((x) => (x ? { ...x, linkType: (type || null) as AdminTask['linkType'], linkId: id || null } : x));
              }}
            >
              <option value="">Aucun</option>
              {links.map((l) => (
                <option key={l.id} value={`${l.type}:${l.id}`}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
          <div className="f">
            <label htmlFor="kn">Note (facultatif)</label>
            <textarea id="kn" style={{ minHeight: 80 }} value={d.note} maxLength={2000} onChange={(e) => set('note', e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', flexWrap: 'wrap', marginTop: 6 }}>
            <button type="button" className="btn d" onClick={onDelete}>
              <AdminIcon name="trash" />
              Supprimer
            </button>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn" onClick={onClose}>
                Annuler
              </button>
              <button type="submit" className="btn p">
                Enregistrer
              </button>
            </div>
          </div>
        </form>
      ) : null}
    </Modal>
  );
}
