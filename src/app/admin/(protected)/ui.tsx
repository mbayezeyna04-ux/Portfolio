'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AdminIcon } from '../AdminIcon';

/*
 * Outils d'interface du dashboard, comme dans la maquette :
 * toasts (avec bouton « Annuler »), fenêtres de confirmation, fenêtres modales
 * et garde-fou « Quitter sans enregistrer ? ».
 */

type ToastOptions = {
  /** Annule l'action. */
  undo?: () => void | Promise<void>;
  /** Action différée : exécutée seulement si personne n'a cliqué sur « Annuler ». */
  commit?: () => void | Promise<void>;
};
type ConfirmOptions = { title: string; text: string; yes?: string; no?: string; danger?: boolean };

type UI = {
  toast: (text: string, options?: ToastOptions) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  setDirty: (dirty: boolean) => void;
  /** Passe par le garde-fou avant de quitter une page en cours de modification. */
  leave: (go: () => void) => void;
};

const Ctx = createContext<UI | null>(null);

export function useUI(): UI {
  const ui = useContext(Ctx);
  if (!ui) throw new Error('useUI hors du dashboard');
  return ui;
}

type ToastState = { id: number; text: string; undo?: ToastOptions['undo'] } | null;
type Pending = { id: number; commit?: ToastOptions['commit'] };

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [toastState, setToastState] = useState<ToastState>(null);
  const [visible, setVisible] = useState(false);
  const [dialog, setDialog] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pending = useRef<Pending | null>(null);
  const dirty = useRef(false);
  const seq = useRef(0);

  // Exécute l'action différée en attente (le toast a disparu sans « Annuler »).
  const flush = useCallback(() => {
    const p = pending.current;
    pending.current = null;
    if (p?.commit) void p.commit();
  }, []);

  const toast = useCallback(
    (text: string, options: ToastOptions = {}) => {
      flush();
      clearTimeout(timer.current);
      const id = ++seq.current;
      pending.current = { id, commit: options.commit };
      const canUndo = !!(options.undo || options.commit);
      setToastState({ id, text, undo: options.undo });
      setVisible(true);
      timer.current = setTimeout(
        () => {
          setVisible(false);
          if (pending.current?.id === id) flush();
        },
        canUndo ? 6000 : 2400,
      );
    },
    [flush],
  );

  const undo = async () => {
    const current = toastState;
    pending.current = null; // l'action différée n'aura pas lieu
    clearTimeout(timer.current);
    setVisible(false);
    if (current?.undo) await current.undo();
    toast('Action annulée');
  };

  // Action différée encore en attente quand on quitte le dashboard : on l'exécute.
  useEffect(() => () => flush(), [flush]);

  const confirm = useCallback((o: ConfirmOptions) => new Promise<boolean>((resolve) => setDialog({ ...o, resolve })), []);

  const setDirty = useCallback((d: boolean) => {
    dirty.current = d;
  }, []);

  const leave = useCallback(
    (go: () => void) => {
      if (!dirty.current) return go();
      void confirm({
        title: 'Quitter sans enregistrer ?',
        text: 'Tes modifications seront perdues.',
        yes: 'Quitter sans enregistrer',
        no: 'Rester sur la page',
      }).then((ok) => {
        if (ok) {
          dirty.current = false;
          go();
        }
      });
    },
    [confirm],
  );

  // Fermeture de l'onglet ou rechargement pendant une modification.
  useEffect(() => {
    const onUnload = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, []);

  const answer = (v: boolean) => {
    dialog?.resolve(v);
    setDialog(null);
  };

  const hasUndo = !!(toastState && (toastState.undo || pending.current?.commit));

  return (
    <Ctx.Provider value={{ toast, confirm, setDirty, leave }}>
      {children}
      <Modal open={!!dialog} onClose={() => answer(false)}>
        {dialog ? (
          <>
            <h2>{dialog.title}</h2>
            <p style={{ color: 'var(--mute)', margin: '0 0 18px' }}>{dialog.text}</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button className="btn" type="button" onClick={() => answer(false)}>
                {dialog.no ?? 'Annuler'}
              </button>
              <button
                className="btn p"
                type="button"
                onClick={() => answer(true)}
                style={dialog.danger !== false ? { background: 'var(--bad)', borderColor: 'var(--bad)' } : undefined}
              >
                {dialog.yes ?? 'Supprimer'}
              </button>
            </div>
          </>
        ) : null}
      </Modal>
      <div className={`toast${visible ? ' on' : ''}${visible && hasUndo ? ' u' : ''}`} role="status" aria-live="polite">
        <span>{toastState?.text}</span>
        {toastState && hasUndo ? (
          <button type="button" onClick={undo}>
            <AdminIcon name="undo" />
            Annuler
          </button>
        ) : null}
      </div>
    </Ctx.Provider>
  );
}

/* Fenêtre modale (fond sombre, carte centrée), fermée par Échap ou un clic à côté. */
export function Modal({ open, onClose, wide, children }: { open: boolean; onClose: () => void; wide?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const first = ref.current?.querySelector<HTMLElement>('input,textarea,select,button.p,button');
    first?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  return (
    <div className="modal on" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`card${wide ? ' wide' : ''}`} ref={ref} role="dialog" aria-modal="true">
        {children}
      </div>
    </div>
  );
}
