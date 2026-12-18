'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { AdminMedia } from '@/lib/admin-data';
import { AdminIcon } from '../../AdminIcon';
import { updateMediaAlt, uploadMedia } from '../medias/actions';
import { Modal, useUI } from '../ui';

/*
 * Créateur de couverture « bento » : un grand visuel et quatre petits, sur un fond au choix.
 * L'image est composée dans le navigateur (1920 × 1080, WebP), puis enregistrée dans la
 * médiathèque comme n'importe quelle image : le reste du site l'affiche comme une couverture normale.
 */

const W = 1920;
const H = 1080;
const GAP = 30;
const BIG = (W - 140 - GAP) / 2;
const SMALL = (BIG - GAP) / 2;
const SLOTS = ['Grand visuel', 'Petit 1', 'Petit 2', 'Petit 3', 'Petit 4'];
const BACKGROUNDS = [
  { name: 'Sable', value: '#ECE4D9' },
  { name: 'Blanc', value: '#FFFFFF' },
  { name: 'Charcoal', value: '#2B2B2B' },
  { name: 'Noir', value: '#000000' },
];

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Images proposées : celles de la galerie du projet d'abord. */
  images: AdminMedia[];
  onCreated: (media: AdminMedia) => void;
};

type Box = { x: number; y: number; s: number; r: number };

function layout(side: 'right' | 'left'): Box[] {
  const m = (W - (2 * BIG + GAP)) / 2;
  const y = (H - BIG) / 2;
  const bigX = side === 'right' ? m + BIG + GAP : m;
  const smallX = side === 'right' ? m : m + BIG + GAP;
  return [
    { x: bigX, y, s: BIG, r: 26 },
    { x: smallX, y, s: SMALL, r: 18 },
    { x: smallX + SMALL + GAP, y, s: SMALL, r: 18 },
    { x: smallX, y: y + SMALL + GAP, s: SMALL, r: 18 },
    { x: smallX + SMALL + GAP, y: y + SMALL + GAP, s: SMALL, r: 18 },
  ];
}

const isLight = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150;
};

/* Images chargées une seule fois, en autorisant leur lecture par le canvas. */
const cache = new Map<string, Promise<HTMLImageElement>>();
function load(src: string): Promise<HTMLImageElement> {
  let p = cache.get(src);
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => {
        cache.delete(src);
        reject(new Error('image'));
      };
      img.src = src;
    });
    cache.set(src, p);
  }
  return p;
}

async function draw(canvas: HTMLCanvasElement, slots: (AdminMedia | null)[], side: 'right' | 'left', bg: string) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const k = canvas.width / W;
  const imgs = await Promise.all(slots.map((m) => (m ? load(m.src).catch(() => null) : Promise.resolve(null))));
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const light = isLight(bg);
  layout(side).forEach((b, i) => {
    const img = imgs[i];
    ctx.save();
    if (light) {
      ctx.shadowColor = 'rgba(70,50,30,.22)';
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 16;
    }
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.s, b.s, b.r);
    ctx.fillStyle = img ? '#000' : light ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.08)';
    ctx.fill();
    ctx.restore();
    if (!img) return;
    // Recadrage carré, centré.
    const c = Math.min(img.naturalWidth, img.naturalHeight);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.s, b.s, b.r);
    ctx.clip();
    ctx.drawImage(img, (img.naturalWidth - c) / 2, (img.naturalHeight - c) / 2, c, c, b.x, b.y, b.s, b.s);
    ctx.restore();
  });
}

export function BentoMaker({ open, onClose, title, images, onCreated }: Props) {
  const { toast } = useUI();
  const [slots, setSlots] = useState<(AdminMedia | null)[]>([null, null, null, null, null]);
  const [active, setActive] = useState(0);
  const [side, setSide] = useState<'right' | 'left'>('right');
  const [bg, setBg] = useState(BACKGROUNDS[0].value);
  const [busy, setBusy] = useState(false);
  const preview = useRef<HTMLCanvasElement>(null);

  // On repart de zéro à chaque ouverture, en proposant les cinq premières images de la galerie.
  useEffect(() => {
    if (!open) return;
    setSlots([0, 1, 2, 3, 4].map((i) => images[i] ?? null));
    setActive(images.length >= 5 ? 0 : Math.min(images.length, 4));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open && preview.current) draw(preview.current, slots, side, bg);
  }, [open, slots, side, bg]);

  const pick = (m: AdminMedia) => {
    const next = [...slots];
    const was = next.findIndex((x) => x?.id === m.id);
    if (was >= 0) next[was] = next[active]; // l'image change de place : on échange
    next[active] = m;
    setSlots(next);
    const empty = next.findIndex((x) => !x);
    setActive(empty >= 0 ? empty : (active + 1) % 5);
  };

  const create = async () => {
    if (slots.some((x) => !x)) return toast('Choisis les 5 images du bento');
    setBusy(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      await draw(canvas, slots, side, bg);
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.9));
      if (!blob) throw new Error('blob');
      const name = `couverture-bento-${(title || 'projet').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.webp`;
      const form = new FormData();
      form.append('file', blob, name);
      form.append('width', String(W));
      form.append('height', String(H));
      form.append('name', name);
      const r = await uploadMedia(form);
      if (!r.ok) {
        toast(r.error);
        return;
      }
      const alt = `Couverture du projet ${title}`.trim();
      await updateMediaAlt(r.id, alt).catch(() => null);
      onCreated({ id: r.id, path: '', src: URL.createObjectURL(blob), name, alt, width: W, height: H, size: blob.size, createdAt: new Date().toISOString(), usedBy: [] });
      toast('Couverture bento créée. Pense à enregistrer le projet.');
      onClose();
    } catch {
      toast("La couverture n'a pas pu être créée. Vérifie ta connexion, puis réessaie.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} wide>
      <div className="line" style={{ marginBottom: 14 }}>
        <h2 style={{ margin: 0 }}>Créer une couverture bento</h2>
        <button type="button" className="icb" aria-label="Fermer" onClick={onClose}>
          <AdminIcon name="x" />
        </button>
      </div>

      <canvas ref={preview} className="bento-cv" width={1920} height={1080} aria-label="Aperçu de la couverture" />

      <div className="bento-slots" role="radiogroup" aria-label="Emplacements du bento">
        {SLOTS.map((label, i) => (
          <button key={label} type="button" role="radio" aria-checked={active === i} className={active === i ? 'on' : undefined} onClick={() => setActive(i)}>
            {slots[i] ? <Image src={slots[i]!.src} alt="" width={96} height={96} sizes="48px" /> : <i />}
            <span>{label}</span>
          </button>
        ))}
      </div>
      <p className="sub" style={{ margin: '0 0 10px', fontSize: 13 }}>
        Clique sur un emplacement, puis sur l&apos;image à y mettre. Les images sont recadrées en carré, au centre.
      </p>
      <div className="pick" style={{ maxHeight: 200, overflowY: 'auto', marginBottom: 18 }}>
        {images.map((m) => {
          const n = slots.findIndex((x) => x?.id === m.id);
          return (
            <button key={m.id} type="button" className="bento-img" aria-label={`Mettre ${m.alt || m.name} dans « ${SLOTS[active]} »`} onClick={() => pick(m)}>
              <Image src={m.src} alt="" width={176} height={120} sizes="88px" className={n >= 0 ? 'sel' : undefined} />
              {n >= 0 ? <b>{n === 0 ? 'G' : n}</b> : null}
            </button>
          );
        })}
      </div>

      <div className="bento-opts">
        <div>
          <label>Grand visuel</label>
          <div className="seg">
            <button type="button" className={side === 'left' ? 'on' : undefined} onClick={() => setSide('left')}>
              À gauche
            </button>
            <button type="button" className={side === 'right' ? 'on' : undefined} onClick={() => setSide('right')}>
              À droite
            </button>
          </div>
        </div>
        <div>
          <label>Fond</label>
          <div className="sw">
            {BACKGROUNDS.map((b) => (
              <button key={b.value} type="button" aria-label={b.name} title={b.name} className={bg.toUpperCase() === b.value ? 'on' : undefined} style={{ background: b.value }} onClick={() => setBg(b.value)} />
            ))}
            <input type="color" aria-label="Autre couleur" title="Autre couleur" value={bg} onChange={(e) => setBg(e.target.value.toUpperCase())} />
          </div>
        </div>
      </div>

      <div className="line" style={{ justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
        <button type="button" className="btn" onClick={onClose}>
          Annuler
        </button>
        <button type="button" className="btn p" onClick={create} disabled={busy}>
          {busy ? 'Création...' : 'Utiliser comme couverture'}
        </button>
      </div>
    </Modal>
  );
}
