'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { AdminSettings } from '@/lib/admin-data';
import { Head } from '../Head';
import { useUI } from '../ui';
import { changePassword, saveSettings } from './actions';

const AZURE = '#00638E';

/* Écran Paramètres (maquette : coordonnées, alertes, confirmation, mot de passe, couleur d'accent, référencement). */
export function SettingsScreen({ settings, siteHost }: { settings: AdminSettings; siteHost: string }) {
  const router = useRouter();
  const { toast, setDirty } = useUI();
  const [c, setC] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ current: '', next: '' });
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => () => setDirty(false), [setDirty]);

  const set = <K extends keyof AdminSettings>(k: K, v: AdminSettings[K]) => {
    setC((x) => ({ ...x, [k]: v }));
    setDirty(true);
  };

  // Aperçu immédiat de la couleur d'accent dans le dashboard (comme la maquette).
  useEffect(() => {
    document.documentElement.style.setProperty('--blue', c.accent_color);
    return () => document.documentElement.style.setProperty('--blue', settings.accent_color);
  }, [c.accent_color, settings.accent_color]);

  const save = async () => {
    setSaving(true);
    const r = await saveSettings(c);
    setSaving(false);
    if (!r.ok) return toast(r.error);
    setDirty(false);
    toast('Paramètres mis à jour');
    router.refresh();
  };

  const password = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwBusy(true);
    const r = await changePassword(pw.current, pw.next);
    setPwBusy(false);
    if (!r.ok) return toast(r.error);
    setPw({ current: '', next: '' });
    toast('Mot de passe modifié');
  };

  const socials: [string, keyof AdminSettings, keyof AdminSettings, string, string][] = [
    ['Instagram', 'instagram_handle', 'instagram_url', '@toncompte', 'https://www.instagram.com/toncompte'],
    ['Behance', 'behance_handle', 'behance_url', 'behance.net/toncompte', 'https://www.behance.net/toncompte'],
    ['LinkedIn', 'linkedin_handle', 'linkedin_url', 'Ton nom', 'https://www.linkedin.com/in/toncompte'],
  ];

  return (
    <>
      <Head title="Paramètres" sub="Tes coordonnées, tes alertes et ton référencement.">
        <button className="btn p" type="button" onClick={save} disabled={saving}>
          {saving ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </Head>
      <div className="form">
        <div>
          <div className="card mb">
            <h2>Coordonnées affichées sur le site</h2>
            <div className="f">
              <label htmlFor="c-mail">Email public</label>
              <input id="c-mail" type="email" value={c.email} placeholder="ton.email@exemple.com" onChange={(e) => set('email', e.target.value)} />
            </div>
            {socials.map(([name, handle, link, ph1, ph2]) => (
              <div key={name} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 10 }}>
                <div className="f">
                  <label htmlFor={`c-${handle}`}>{name} (texte affiché)</label>
                  <input id={`c-${handle}`} value={String(c[handle])} placeholder={ph1} maxLength={120} onChange={(e) => set(handle, e.target.value as never)} />
                </div>
                <div className="f">
                  <label htmlFor={`c-${link}`}>Lien du profil</label>
                  <input id={`c-${link}`} type="url" inputMode="url" value={String(c[link])} placeholder={ph2} maxLength={300} onChange={(e) => set(link, e.target.value as never)} />
                </div>
              </div>
            ))}
            <div className="f" style={{ margin: 0 }}>
              <label htmlFor="c-wa">WhatsApp (affiché discrètement en bas de la page Contact)</label>
              <input id="c-wa" value={c.whatsapp} placeholder="+221 ..." maxLength={40} onChange={(e) => set('whatsapp', e.target.value)} />
            </div>
            <p className="sub" style={{ fontSize: 12, margin: '10px 0 0' }}>
              Sans lien de profil, l&apos;icône du réseau mène à la page Contact.
            </p>
          </div>

          <div className="card mb">
            <h2>Alertes de nouveaux messages</h2>
            <div className="line" style={{ marginBottom: 14 }}>
              <span id="l-notif">M&apos;envoyer un email à chaque nouveau message</span>
              <label className="tog">
                <input type="checkbox" aria-labelledby="l-notif" checked={c.notify_enabled} onChange={(e) => set('notify_enabled', e.target.checked)} />
                <span />
              </label>
            </div>
            <div className="f" style={{ margin: 0 }}>
              <label htmlFor="c-notif">Email qui reçoit les alertes</label>
              <input id="c-notif" type="email" value={c.notify_email} placeholder="ton.email@exemple.com" onChange={(e) => set('notify_email', e.target.value)} />
            </div>
          </div>

          <div className="card mb">
            <h2>Email de confirmation au client</h2>
            <p className="sub" style={{ margin: '-8px 0 14px', fontSize: 13 }}>
              Envoyé automatiquement à la personne qui t&apos;écrit depuis le site, juste après son message.
            </p>
            <div className="line" style={{ marginBottom: 14 }}>
              <span id="l-conf">Envoyer un email de confirmation</span>
              <label className="tog">
                <input type="checkbox" aria-labelledby="l-conf" checked={c.confirm_enabled} onChange={(e) => set('confirm_enabled', e.target.checked)} />
                <span />
              </label>
            </div>
            <div className="f" style={{ margin: 0 }}>
              <label htmlFor="confT">Texte de l&apos;email</label>
              <textarea id="confT" style={{ minHeight: 190 }} value={c.confirm_text} maxLength={5000} onChange={(e) => set('confirm_text', e.target.value)} />
              <p className="sub" style={{ fontSize: 12, margin: '6px 0 0' }}>
                {'{prénom}'} est remplacé par le prénom du client.
              </p>
            </div>
          </div>

          <form className="card" onSubmit={password}>
            <h2>Mot de passe</h2>
            <div className="f">
              <label htmlFor="pw1">Mot de passe actuel</label>
              <input id="pw1" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw((x) => ({ ...x, current: e.target.value }))} />
            </div>
            <div className="f">
              <label htmlFor="pw2">Nouveau mot de passe (10 caractères au minimum)</label>
              <input id="pw2" type="password" autoComplete="new-password" minLength={10} value={pw.next} onChange={(e) => setPw((x) => ({ ...x, next: e.target.value }))} />
            </div>
            <button className="btn" type="submit" disabled={pwBusy}>
              {pwBusy ? 'Changement en cours...' : 'Changer le mot de passe'}
            </button>
          </form>
        </div>

        <div>
          <div className="card mb">
            <h2>Couleur d&apos;accent</h2>
            <p className="sub" style={{ margin: '-8px 0 14px', fontSize: 13 }}>
              Utilisée pour les boutons principaux, les numéros du process et le lien actif. Le site en déduit automatiquement des nuances lisibles en mode clair et en mode sombre.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <input
                type="color"
                aria-label="Couleur d'accent"
                value={c.accent_color.toLowerCase()}
                onChange={(e) => set('accent_color', e.target.value.toUpperCase())}
                style={{ width: 54, height: 44, padding: 3, borderRadius: 10, cursor: 'pointer' }}
              />
              <code style={{ fontSize: 14 }}>{c.accent_color.toUpperCase()}</code>
              <span style={{ display: 'inline-flex', alignItems: 'center', height: 40, padding: '0 16px', borderRadius: 12, background: c.accent_color, color: '#fff', fontWeight: 600, fontSize: 14 }}>
                Démarrer un projet
              </span>
              <button className="btn" type="button" onClick={() => set('accent_color', AZURE)} disabled={c.accent_color.toUpperCase() === AZURE.toUpperCase()}>
                Revenir au bleu azur
              </button>
            </div>
          </div>

          <div className="card">
            <h2>Référencement Google</h2>
            <div className="f">
              <label htmlFor="seoT">Titre</label>
              <input id="seoT" value={c.seo_title} maxLength={120} onChange={(e) => set('seo_title', e.target.value)} />
            </div>
            <div className="f">
              <label htmlFor="seoD">Description</label>
              <textarea id="seoD" style={{ minHeight: 80 }} value={c.seo_description} maxLength={300} onChange={(e) => set('seo_description', e.target.value)} />
            </div>
            <label>Aperçu dans Google</label>
            <div className="serp">
              <small>{siteHost}</small>
              <b>{c.seo_title}</b>
              <p>{c.seo_description}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
