'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { AdminMedia } from '@/lib/admin-data';
import { fileSize } from '@/lib/format';
import { AdminIcon } from '../../AdminIcon';
import { Head } from '../Head';
import { Modal, useUI } from '../ui';
import { deleteMedia, updateMediaAlt, uploadMedia } from './actions';

const MAX_SIDE = 2000;
const QUALITY = 0.8;

/**
 * Réduit l'image (2000 px au plus sur le grand côté) et la convertit en WebP dans le navigateur.
 * Les rares navigateurs qui ne savent pas produire du WebP donnent un JPEG.
 */
async function compress(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const toBlob = (type: string, q: number) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, q));
  let blob = await toBlob('image/webp', QUALITY);
  if (!blob || blob.type !== 'image/webp') blob = await toBlob('image/jpeg', 0.85);
  if (!blob) throw new Error('conversion impossible');
  return { blob, width: canvas.width, height: canvas.height };
}

/* Écran Médiathèque (maquette : envoi, grille d'images, fenêtre de description). */
export function MediaScreen({ media }: { media: AdminMedia[] }) {
  const router = useRouter();
  const { toast } = useUI();
  const [hidden, setHidden] = useState<string[]>([]);
  const [sizes, setSizes] = useState<Record<string, [number, number]>>({});
  const [busy, setBusy] = useState('');
  const [over, setOver] = useState(false);
  const [open, setOpen] = useState<AdminMedia | null>(null);
  const [alt, setAlt] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const list = media.filter((m) => !hidden.includes(m.id));
  useEffect(() => setHidden((h) => h.filter((id) => media.some((m) => m.id === id))), [media]);

  const upload = async (files: FileList | File[]) => {
    const images = [...files].filter((f) => f.type.startsWith('image/'));
    if (!images.length) return toast("Choisis des fichiers d'image (JPG, PNG, WebP...)");
    let n = 0;
    for (const [i, f] of images.entries()) {
      setBusy(`Envoi de l'image ${i + 1} sur ${images.length}...`);
      try {
        const { blob, width, height } = await compress(f);
        const form = new FormData();
        form.append('file', blob, f.name);
        form.append('name', f.name.replace(/\.[^.]+$/, ''));
        form.append('width', String(width));
        form.append('height', String(height));
        const r = await uploadMedia(form);
        if (!r.ok) {
          toast(r.error);
          continue;
        }
        setSizes((s) => ({ ...s, [r.id]: [f.size, blob.size] }));
        n++;
      } catch {
        toast(`L'image « ${f.name} » n'a pas pu être lue`);
      }
    }
    setBusy('');
    if (input.current) input.current.value = '';
    if (n) toast(`${n} image${n > 1 ? 's' : ''} ajoutée${n > 1 ? 's' : ''} et allégée${n > 1 ? 's' : ''}`);
    router.refresh();
  };

  const show = (m: AdminMedia) => {
    setOpen(m);
    setAlt(m.alt);
  };

  const saveAlt = async () => {
    if (!open) return;
    const r = await updateMediaAlt(open.id, alt);
    if (!r.ok) return toast(r.error);
    setOpen(null);
    toast("Description de l'image enregistrée");
    router.refresh();
  };

  const remove = (m: AdminMedia) => {
    if (m.usedBy.length) return;
    setOpen(null);
    setHidden((h) => [...h, m.id]);
    // La suppression n'a lieu qu'à la fin du toast, pour laisser le temps d'annuler.
    toast(`Image « ${m.name} » supprimée`, {
      undo: () => setHidden((h) => h.filter((x) => x !== m.id)),
      commit: async () => {
        const r = await deleteMedia(m.id);
        if (!r.ok) {
          setHidden((h) => h.filter((x) => x !== m.id));
          toast(r.error);
        }
        router.refresh();
      },
    });
  };

  return (
    <>
      <Head title="Médiathèque" sub={`${list.length} image${list.length > 1 ? 's' : ''}. Clique sur une image pour sa description, son utilisation ou la supprimer.`} />
      <label
        className="drop"
        htmlFor="up"
        style={over ? { borderColor: 'var(--blue)', color: 'var(--ink)' } : undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (!busy) void upload(e.dataTransfer.files);
        }}
      >
        <AdminIcon name="upl" />
        <p style={{ margin: '8px 0 0' }} aria-live="polite">
          {busy || 'Clique ou dépose tes images ici. Elles sont converties et allégées automatiquement.'}
        </p>
        <input
          type="file"
          id="up"
          ref={input}
          accept="image/*"
          multiple
          hidden
          disabled={!!busy}
          onChange={(e) => e.target.files && void upload(e.target.files)}
        />
      </label>
      <div className="grid3">
        {list.map((m) => {
          const s = sizes[m.id];
          return (
            <button key={m.id} type="button" className="med" onClick={() => show(m)}>
              <Image src={m.src} alt={m.alt} width={m.width} height={m.height} sizes="(max-width:760px) 50vw, 220px" />
              <div>
                <b>{m.name}</b>
                {s ? (
                  <span>
                    {fileSize(s[0])} → <span className="ok">{fileSize(s[1])}</span>
                  </span>
                ) : (
                  <span>{m.usedBy.length ? `Utilisée : ${m.usedBy.length} fois` : <span className="wn">Non utilisée</span>}</span>
                )}
                {m.alt ? null : (
                  <>
                    <br />
                    <span className="wn">Description à ajouter</span>
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>
      {list.length ? null : <p className="empty">Aucune image pour l&apos;instant.</p>}

      <Modal open={!!open} onClose={() => setOpen(null)}>
        {open ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void saveAlt();
            }}
          >
            <div className="line" style={{ marginBottom: 12 }}>
              <h2 style={{ margin: 0, overflowWrap: 'anywhere' }}>{open.name}</h2>
              <button type="button" className="icb" aria-label="Fermer" onClick={() => setOpen(null)}>
                <AdminIcon name="x" />
              </button>
            </div>
            <Image src={open.src} alt="" width={open.width} height={open.height} sizes="400px" style={{ width: '100%', height: 'auto', maxHeight: '45vh', objectFit: 'contain', borderRadius: 10, marginBottom: 14, background: 'var(--s2)' }} />
            <div className="f">
              <label htmlFor="malt">Description de l&apos;image (pour Google et les personnes malvoyantes)</label>
              <input id="malt" value={alt} maxLength={300} onChange={(e) => setAlt(e.target.value)} placeholder="Par exemple : packaging OCEA, tube de soin bleu" />
            </div>
            <p style={{ fontSize: 14, margin: '0 0 16px' }}>
              {open.usedBy.length ? `Utilisée dans : ${open.usedBy.join(', ')}` : <span className="wn">Cette image n&apos;est utilisée nulle part.</span>}
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn d"
                disabled={!!open.usedBy.length}
                title={open.usedBy.length ? "Retire-la d'abord des projets qui l'utilisent" : undefined}
                onClick={() => remove(open)}
              >
                <AdminIcon name="trash" />
                Supprimer l&apos;image
              </button>
              <button type="submit" className="btn p">
                Enregistrer
              </button>
            </div>
            {open.usedBy.length ? (
              <p className="sub" style={{ fontSize: 12 }}>
                Pour la supprimer, retire-la d&apos;abord des projets qui l&apos;utilisent.
              </p>
            ) : null}
          </form>
        ) : null}
      </Modal>
    </>
  );
}
