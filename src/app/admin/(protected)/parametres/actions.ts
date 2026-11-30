'use server';

import type { AdminSettings } from '@/lib/admin-data';
import { logActivity } from '@/lib/activity';
import { requireAdmin } from '@/lib/auth';
import { revalidateSite } from '@/lib/revalidate';
import { createSessionClient } from '@/lib/supabase/server';

type Result = { ok: true } | { ok: false; error: string };

const EMAIL = /^\S+@\S+\.\S+$/;
const COLOR = /^#[0-9A-Fa-f]{6}$/;
const FAILED = "L'enregistrement n'a pas pu se faire. Réessaie dans un instant.";

/** Adresse de profil : vide, ou https://... (on ajoute https:// si elle a été oubliée). */
function url(v: unknown, label: string): string | { error: string } {
  let s = String(v ?? '').trim();
  if (!s) return '';
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  s = s.replace(/^http:\/\//i, 'https://');
  try {
    const u = new URL(s);
    if (!u.hostname.includes('.')) throw new Error();
    return u.toString().slice(0, 300);
  } catch {
    return { error: `Le lien ${label} n'est pas une adresse valide.` };
  }
}

export async function saveSettings(input: AdminSettings): Promise<Result> {
  await requireAdmin();
  const t = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);

  const email = t(input.email, 254);
  if (email && !EMAIL.test(email)) return { ok: false, error: "L'email public n'est pas valide." };
  const notifyEmail = t(input.notify_email, 254);
  if (input.notify_enabled && !EMAIL.test(notifyEmail)) return { ok: false, error: "Indique l'email qui reçoit les alertes, ou désactive les alertes." };
  if (notifyEmail && !EMAIL.test(notifyEmail)) return { ok: false, error: "L'email des alertes n'est pas valide." };
  const confirmText = t(input.confirm_text, 5000);
  if (input.confirm_enabled && !confirmText) return { ok: false, error: "Écris le texte de l'email de confirmation, ou désactive-le." };
  const accent = COLOR.test(input.accent_color) ? input.accent_color.toUpperCase() : null;
  if (!accent) return { ok: false, error: "La couleur d'accent n'est pas valide." };
  const seoTitle = t(input.seo_title, 120);
  const seoDescription = t(input.seo_description, 300);
  if (!seoTitle || !seoDescription) return { ok: false, error: 'Le titre et la description pour Google ne peuvent pas être vides.' };

  const ig = url(input.instagram_url, 'Instagram');
  const be = url(input.behance_url, 'Behance');
  const li = url(input.linkedin_url, 'LinkedIn');
  for (const x of [ig, be, li]) if (typeof x !== 'string') return { ok: false, error: x.error };

  const sb = await createSessionClient();
  const { error } = await sb
    .from('settings')
    .update({
      email,
      instagram_handle: t(input.instagram_handle, 120),
      instagram_url: ig as string,
      behance_handle: t(input.behance_handle, 120),
      behance_url: be as string,
      linkedin_handle: t(input.linkedin_handle, 120),
      linkedin_url: li as string,
      whatsapp: t(input.whatsapp, 40),
      notify_enabled: !!input.notify_enabled,
      notify_email: notifyEmail,
      confirm_enabled: !!input.confirm_enabled,
      confirm_text: confirmText,
      accent_color: accent,
      seo_title: seoTitle,
      seo_description: seoDescription,
    })
    .eq('id', true);
  if (error) return { ok: false, error: FAILED };
  await logActivity(sb, 'Paramètres mis à jour');
  revalidateSite();
  return { ok: true };
}

/** Changement de mot de passe : l'actuel est vérifié par Supabase Auth avant le changement. */
export async function changePassword(current: string, next: string): Promise<Result> {
  const user = await requireAdmin();
  if (!current) return { ok: false, error: 'Indique ton mot de passe actuel.' };
  if (String(next ?? '').length < 10) return { ok: false, error: "Le nouveau mot de passe doit faire au moins 10 caractères." };
  if (next === current) return { ok: false, error: "Le nouveau mot de passe doit être différent de l'actuel." };
  const sb = await createSessionClient();
  const check = await sb.auth.signInWithPassword({ email: user.email ?? '', password: current });
  if (check.error) return { ok: false, error: 'Le mot de passe actuel est incorrect.' };
  const { error } = await sb.auth.updateUser({ password: next });
  if (error) return { ok: false, error: 'Ce mot de passe a été refusé. Choisis-en un plus solide, puis réessaie.' };
  await logActivity(sb, 'Mot de passe modifié');
  return { ok: true };
}
