'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import type { AdminTask, LinkOption } from '@/lib/admin-data';
import { AdminIcon } from '../../AdminIcon';
import { Head } from '../Head';
import { addDays, ds, isLate, parse, sortTasks, TAGS, TaskDialog, TaskItem, today, useTasks, weekStart } from '../tasks';
import { useUI } from '../ui';
import { addTask, deleteTask, moveTask } from './actions';

const JF = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
const MF = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/* Agenda privé (maquette : vues Semaine et Mois, ajout rapide, glisser d'un jour à l'autre). */
export function AgendaScreen({ tasks: initial, links }: { tasks: AdminTask[]; links: LinkOption[] }) {
  const router = useRouter();
  const { toast } = useUI();
  const { tasks, setTasks, editing, setEditing, toggle, save, remove, patch } = useTasks(initial);
  const [view, setView] = useState<'semaine' | 'mois'>('semaine');
  const [ref, setRef] = useState(today());
  const [title, setTitle] = useState('');
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const td = today();
  const [day, setDay] = useState(td);
  const input = useRef<HTMLInputElement>(null);

  const late = sortTasks(tasks.filter(isLate));
  const on = (d: string) => sortTasks(tasks.filter((t) => t.date === d));

  const step = (n: number) => {
    if (view === 'semaine') {
      const next = addDays(ref, 7 * n);
      setRef(next);
      // Le jour proposé pour l'ajout rapide suit la semaine affichée (comme la maquette).
      setDay(weekStart(next) === weekStart(td) ? td : weekStart(next));
    } else {
      const r = parse(ref);
      setRef(ds(new Date(r.getFullYear(), r.getMonth() + n, 1)));
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = title.trim();
    if (!v) {
      toast("Écris d'abord la tâche");
      return input.current?.focus();
    }
    const r = await addTask(v, day || td);
    if (!r.ok) return toast(r.error);
    const t: AdminTask = { id: r.id, title: v, date: day || td, time: '', tag: 'client', urgent: false, note: '', linkType: null, linkId: null, done: false };
    setTasks((l) => [...l, t]);
    setTitle('');
    input.current?.focus();
    router.refresh();
    toast(`Tâche ajoutée au ${parse(t.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}`, {
      undo: async () => {
        setTasks((l) => l.filter((x) => x.id !== t.id));
        await deleteTask(t.id);
        router.refresh();
      },
    });
  };

  const dropOn = async (d: string) => {
    const t = tasks.find((x) => x.id === drag);
    setDrag(null);
    setOver(null);
    if (!t || t.date === d) return;
    patch(t.id, { date: d });
    const r = await moveTask(t.id, d);
    if (!r.ok) {
      patch(t.id, { date: t.date });
      return toast(r.error);
    }
    router.refresh();
    toast(`« ${t.title} » déplacée`, {
      undo: async () => {
        patch(t.id, { date: t.date });
        await moveTask(t.id, t.date);
        router.refresh();
      },
    });
  };

  const item = (t: AdminTask, isLateItem = false) => (
    <TaskItem
      key={t.id}
      task={t}
      late={isLateItem}
      links={links}
      onToggle={() => toggle(t)}
      onOpen={() => setEditing(t)}
      draggable={view === 'semaine'}
      onDragStart={(e) => {
        setDrag(t.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onDragEnd={() => {
        setDrag(null);
        setOver(null);
      }}
    />
  );

  let label = '';
  let body: React.ReactNode;
  if (view === 'semaine') {
    const w0 = weekStart(ref);
    const days = Array.from({ length: 7 }, (_, i) => addDays(w0, i));
    const a = parse(days[0]);
    const b = parse(days[6]);
    const sh = (x: Date) => x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    label = a.getMonth() === b.getMonth() ? `${a.getDate()} au ${b.getDate()} ${MF[b.getMonth()]}` : `${sh(a)} au ${sh(b)}`;
    body = (
      <div className="wk">
        {days.map((d, i) => {
          const isToday = d === td;
          const L = isToday ? late : [];
          return (
            <section
              key={d}
              className={`day${isToday ? ' today' : ''}${over === d ? ' ov' : ''}`}
              aria-label={`${JF[i]} ${parse(d).getDate()}`}
              onDragOver={(e) => {
                if (!drag) return;
                e.preventDefault();
                setOver(d);
              }}
              onDragLeave={() => setOver((o) => (o === d ? null : o))}
              onDrop={(e) => {
                e.preventDefault();
                void dropOn(d);
              }}
            >
              <h3>
                {JF[i]} <b>{parse(d).getDate()}</b>
                {isToday ? <span className="tod">Aujourd&apos;hui</span> : null}
              </h3>
              {L.length ? (
                <>
                  <p className="lt">En retard</p>
                  {L.map((t) => item(t, true))}
                </>
              ) : null}
              {on(d).map((t) => item(t))}
              <button
                type="button"
                className="plus"
                onClick={() => {
                  setDay(d);
                  input.current?.focus();
                }}
              >
                + Ajouter
              </button>
            </section>
          );
        })}
      </div>
    );
  } else {
    const r = parse(ref);
    const m = r.getMonth();
    const s0 = weekStart(ds(new Date(r.getFullYear(), m, 1)));
    label = `${MF[m]} ${r.getFullYear()}`;
    body = (
      <div className="mo">
        {JF.map((j) => (
          <div key={j} className="dh">
            {j}
          </div>
        ))}
        {Array.from({ length: 42 }, (_, i) => {
          const d = addDays(s0, i);
          const x = parse(d);
          const ts = on(d);
          const open = ts.filter((t) => !t.done).length;
          return (
            <button
              key={d}
              type="button"
              className={`mc${x.getMonth() !== m ? ' out' : ''}${d === td ? ' today' : ''}`}
              aria-label={`${x.getDate()} ${MF[x.getMonth()]}, ${ts.length} tâche${ts.length > 1 ? 's' : ''}`}
              onClick={() => {
                setRef(d);
                setView('semaine');
              }}
            >
              <span className="dn">{x.getDate()}</span>
              {ts.slice(0, 3).map((t) => (
                <i key={t.id} className={t.done ? 'd' : undefined} style={{ '--tg': TAGS[t.tag][1] } as React.CSSProperties}>
                  {t.title}
                </i>
              ))}
              {ts.length > 3 ? <span className="more">+{ts.length - 3} autre{ts.length - 3 > 1 ? 's' : ''}</span> : null}
              {open ? <span className="cnt">{open}</span> : null}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <>
      <Head title="Agenda" sub="Ta to do list, organisée par jour. Visible uniquement par toi." />
      <div className="tabs" role="tablist">
        {(
          [
            ['semaine', 'Semaine'],
            ['mois', 'Mois'],
          ] as const
        ).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={view === k} className={view === k ? 'on' : undefined} onClick={() => setView(k)}>
            {l}
          </button>
        ))}
      </div>
      <div className="ag-bar">
        <form className="ag-add" onSubmit={add}>
          <input id="tq" ref={input} placeholder="Nouvelle tâche, par exemple Envoyer le devis à Awa" aria-label="Nouvelle tâche" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />
          <input id="tdd" type="date" value={day} aria-label="Jour" onChange={(e) => setDay(e.target.value)} />
          <button className="btn p" type="submit">
            <AdminIcon name="plus" />
            Ajouter
          </button>
        </form>
        <div className="ag-nav">
          <button type="button" className="icb" aria-label="Période précédente" onClick={() => step(-1)}>
            <AdminIcon name="chl" />
          </button>
          <b>{label}</b>
          <button type="button" className="icb" aria-label="Période suivante" onClick={() => step(1)}>
            <AdminIcon name="chr" />
          </button>
          <button
            type="button"
            className="btn sm"
            onClick={() => {
              setRef(td);
              setDay(td);
            }}
          >
            Aujourd&apos;hui
          </button>
        </div>
      </div>
      <div className="tags">
        {Object.values(TAGS).map(([name, color]) => (
          <span key={name} style={{ '--tg': color } as React.CSSProperties}>
            <i />
            {name}
          </span>
        ))}
        <span>
          <AdminIcon name="flag" />
          Urgent
        </span>
      </div>
      {body}
      <TaskDialog task={editing} links={links} onClose={() => setEditing(null)} onSave={(next) => editing && save(editing, next)} onDelete={() => editing && remove(editing)} />
    </>
  );
}
