'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { AdminMessage, MessageStatus } from '@/lib/admin-data';
import { AdminIcon } from '../../AdminIcon';
import { Head } from '../Head';
import { useUI } from '../ui';
import { deleteMessage, markRead, saveMessageNotes, setMessageStatus } from './actions';

const STATUS: Record<MessageStatus, string> = { nouveau: 'Nouveau', lu: 'Lu', repondu: 'Répondu', archive: 'Archivé' };
type Filter = 'boite' | MessageStatus;
const FILTERS: [Filter, string][] = [
  ['boite', 'Boîte de réception'],
  ['nouveau', 'Nouveaux'],
  ['lu', 'Lus'],
  ['repondu', 'Répondus'],
  ['archive', 'Archivés'],
];

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const when = (iso: string) => {
  const d = new Date(iso);
  const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === new Date().toDateString()) return `Aujourd'hui, ${time}`;
  const y = new Date();
  y.setDate(y.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return `Hier, ${time}`;
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', ...(d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
};

/* Écran Messages (maquette : liste à gauche, lecture à droite). */
export function MessagesScreen({ messages, notifyEnabled, initialId }: { messages: AdminMessage[]; notifyEnabled: boolean; initialId?: string }) {
  const router = useRouter();
  const { toast, confirm } = useUI();
  const [list, setList] = useState(messages);
  const [filter, setFilter] = useState<Filter>('boite');
  const [q, setQ] = useState('');
  const [current, setCurrent] = useState<string | null>(initialId && messages.some((m) => m.id === initialId) ? initialId : null);
  const [notes, setNotes] = useState('');
  const detail = useRef<HTMLDivElement>(null);

  useEffect(() => setList(messages), [messages]);

  // Recherche : tous les mots tapés, sans tenir compte des accents ni des majuscules.
  const words = norm(q).split(/\s+/).filter(Boolean);
  const matches = (x: AdminMessage) => {
    if (!words.length) return true;
    const hay = norm([x.name, x.email, x.phone, x.projectType, x.body, x.notes].join(' '));
    return words.every((w) => hay.includes(w));
  };
  const inFilter = (x: AdminMessage, f: Filter) => (f === 'boite' ? x.status !== 'archive' : x.status === f);
  const shown = list.filter((x) => inFilter(x, filter) && matches(x));
  const count = (f: Filter) => list.filter((x) => inFilter(x, f) && matches(x)).length;
  // Pendant une recherche, aucun message n'est ouvert automatiquement (il passerait en « Lu » sans avoir été lu).
  const m = words.length
    ? (shown.find((x) => x.id === current) ?? null)
    : (list.find((x) => x.id === current) ?? shown[0] ?? null);

  const patch = (id: string, change: Partial<AdminMessage>) => setList((l) => l.map((x) => (x.id === id ? { ...x, ...change } : x)));

  // Ouverture : « Nouveau » passe en « Lu », et les notes du message s'affichent.
  useEffect(() => {
    if (!m) return;
    // Fixe le message affiché : il reste ouvert même s'il quitte le filtre « Nouveaux ».
    setCurrent(m.id);
    setNotes(m.notes);
    if (m.status === 'nouveau') {
      patch(m.id, { status: 'lu' });
      void markRead(m.id).then(() => router.refresh());
    }
  }, [m?.id]);

  const open = (id: string) => {
    setCurrent(id);
    if (window.innerWidth <= 900) setTimeout(() => detail.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  const status = async (s: MessageStatus) => {
    if (!m) return;
    const before = m.status;
    patch(m.id, { status: s });
    const r = await setMessageStatus(m.id, s);
    if (!r.ok) {
      patch(m.id, { status: before });
      return toast(r.error);
    }
    router.refresh();
    toast('Statut du message modifié', {
      undo: async () => {
        patch(m.id, { status: before });
        await setMessageStatus(m.id, before);
        router.refresh();
      },
    });
  };

  const saveNotes = async () => {
    if (!m) return;
    const r = await saveMessageNotes(m.id, notes);
    if (!r.ok) return toast(r.error);
    patch(m.id, { notes });
    toast('Note enregistrée');
  };

  const remove = async () => {
    if (!m) return;
    const ok = await confirm({ title: `Supprimer le message de ${m.name} ?`, text: 'Le message sera effacé.', yes: 'Supprimer', no: 'Annuler' });
    if (!ok) return;
    const r = await deleteMessage(m.id);
    if (!r.ok) return toast(r.error);
    setList((l) => l.filter((x) => x.id !== m.id));
    setCurrent(null);
    toast('Message supprimé');
    router.refresh();
  };

  const phoneDigits = m?.phone.replace(/[^\d]/g, '') ?? '';
  const mailto = m ? `mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(`Votre projet : ${m.projectType}`)}` : '#';

  return (
    <>
      <Head title="Messages" sub="Les demandes envoyées par le formulaire de contact de ton site." />
      <p className="sub" style={{ margin: '-6px 0 16px', fontSize: 13 }}>
        {notifyEnabled ? 'Tu reçois aussi un email à chaque nouveau message.' : 'Les alertes par email sont désactivées (Paramètres).'}
      </p>
      <div className="tabs" role="tablist">
        {FILTERS.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={filter === k} className={filter === k ? 'on' : undefined} onClick={() => {
              setFilter(k);
              setCurrent(null);
            }}>
            {label} ({count(k)})
          </button>
        ))}
      </div>

      {list.length ? (
        <div className="tb">
          <input
            type="search"
            placeholder="Rechercher un nom, un email, un mot..."
            aria-label="Rechercher dans les messages"
            value={q}
            maxLength={100}
            onChange={(e) => setQ(e.target.value)}
            style={{ maxWidth: 360 }}
          />
        </div>
      ) : null}

      {list.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: 'var(--mute)' }}>
          Aucun message pour l&apos;instant. Les demandes envoyées depuis la page Contact de ton site arriveront ici.
        </div>
      ) : (
        <div className="msg">
          <div className="card" style={{ padding: 0, alignSelf: 'start' }}>
            {shown.length ? (
              shown.map((x) => (
                <div
                  key={x.id}
                  className={`mi${m && x.id === m.id ? ' on' : ''}`}
                  role="button"
                  tabIndex={0}
                  aria-current={m && x.id === m.id ? 'true' : undefined}
                  onClick={() => open(x.id)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open(x.id))}
                >
                  <div className="h">
                    <b>
                      {x.status === 'nouveau' ? <span className="dot" aria-label="Nouveau" /> : null}
                      {x.name}
                    </b>
                    <span style={{ color: 'var(--mute)', whiteSpace: 'nowrap' }}>{when(x.createdAt)}</span>
                  </div>
                  <p>{x.body}</p>
                </div>
              ))
            ) : (
              <p style={{ padding: 20, margin: 0, color: 'var(--mute)', fontSize: 14 }}>
                {words.length ? 'Aucun message ne correspond à ta recherche.' : 'Aucun message dans ce filtre.'}
              </p>
            )}
          </div>

          {m ? (
            <div className="card" ref={detail} style={{ alignSelf: 'start' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ margin: 0 }}>{m.name}</h2>
                  <p className="sub" style={{ overflowWrap: 'anywhere' }}>
                    {m.email}
                    {m.phone ? ` · ${m.phone}` : ''}
                  </p>
                  <span className="tag">{m.projectType}</span>
                  <span style={{ marginLeft: 8, fontSize: 12, color: 'var(--mute)' }}>{when(m.createdAt)}</span>
                </div>
                <select aria-label="Statut du message" value={m.status} onChange={(e) => status(e.target.value as MessageStatus)} style={{ maxWidth: 150, alignSelf: 'flex-start' }}>
                  {(Object.keys(STATUS) as MessageStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {STATUS[s]}
                    </option>
                  ))}
                </select>
              </div>
              <p style={{ fontSize: 16, lineHeight: 1.6, margin: '20px 0', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{m.body}</p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <a className="btn p" href={mailto}>
                  <AdminIcon name="mail" />
                  Répondre par email
                </a>
                {phoneDigits.length >= 8 ? (
                  <a className="btn" href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noopener noreferrer">
                    <AdminIcon name="wa" />
                    Répondre sur WhatsApp
                  </a>
                ) : null}
                <button type="button" className="btn d" onClick={remove}>
                  <AdminIcon name="trash" />
                  Supprimer
                </button>
              </div>
              <div className="f" style={{ margin: '22px 0 10px' }}>
                <label htmlFor="mnotes">Notes internes (visibles par toi seule)</label>
                <textarea id="mnotes" value={notes} maxLength={5000} onChange={(e) => setNotes(e.target.value)} placeholder="Par exemple : devis envoyé le 3 décembre" />
              </div>
              <button type="button" className="btn sm" onClick={saveNotes} disabled={notes === m.notes}>
                Enregistrer la note
              </button>
            </div>
          ) : shown.length ? (
            <div className="card" style={{ alignSelf: 'start', color: 'var(--mute)', textAlign: 'center' }}>
              Clique sur un message pour le lire.
            </div>
          ) : null}
        </div>
      )}
    </>
  );
}
