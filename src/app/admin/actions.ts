'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { revalidateSite } from '@/lib/revalidate';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createSessionClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/site-url';

export type FormState = { error?: string; ok?: string; email?: string };

const NOT_CONFIGURED = "La connexion n'est pas encore configurée : les clés Supabase manquent dans Netlify.";
const EMAIL_RE = /^\S+@\S+\.\S+$/;

/* ---------- Connexion ---------- */

export async function signIn(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  if (!email || !password) return { error: 'Entre ton email et ton mot de passe.', email };
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED, email };

  const sb = await createSessionClient();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    if (error?.status === 429) return { error: 'Trop de tentatives. Réessaie dans quelques minutes.', email };
    // Pas de réponse de Supabase (réseau, projet en pause) : ce n'est pas le mot de passe.
    if (!error?.status || error.status >= 500) return { error: 'Connexion impossible pour le moment. Réessaie dans un instant.', email };
    return { error: 'Email ou mot de passe incorrect.', email };
  }
  const { data: admin } = await sb.from('admins').select('user_id').eq('user_id', data.user.id).maybeSingle();
  if (!admin) {
    await sb.auth.signOut();
    return { error: "Ce compte n'a pas accès au dashboard." };
  }
  // Vide la corbeille des projets de plus de 30 jours (en plus de la tâche planifiée de Supabase).
  await sb.rpc('purge_trash').then(
    () => undefined,
    () => undefined,
  );
  redirect('/admin');
}

/* ---------- Mot de passe oublié ---------- */

export async function sendResetLink(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get('email') ?? '').trim();
  if (!EMAIL_RE.test(email)) return { error: 'Entre ton email pour recevoir le lien.', email };
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED, email };

  const origin = (await headers()).get('origin') || SITE_URL;
  const sb = await createSessionClient();
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/admin/auth/callback` });
  if (error?.status === 429) return { error: 'Trop de demandes. Réessaie dans quelques minutes.', email };
  // Même réponse dans tous les autres cas, pour ne pas révéler quels emails existent.
  return { ok: "Si cet email est autorisé, un lien vient de t'être envoyé. Ouvre-le dans ce même navigateur.", email };
}

/* ---------- Nouveau mot de passe (après le lien reçu par email) ---------- */

export async function updatePassword(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const password = String(form.get('password') ?? '');
  const confirm = String(form.get('confirm') ?? '');
  if (password.length < 10) return { error: "Choisis un mot de passe d'au moins 10 caractères." };
  if (password !== confirm) return { error: 'Les deux mots de passe ne sont pas identiques.' };

  const sb = await createSessionClient();
  const { error } = await sb.auth.updateUser({ password });
  if (error) return { error: "Le mot de passe n'a pas pu être changé. Choisis-en un plus solide, puis réessaie." };
  redirect('/admin');
}

/* ---------- Déconnexion ---------- */

export async function signOut() {
  if (isSupabaseConfigured()) {
    const sb = await createSessionClient();
    await sb.auth.signOut();
  }
  redirect('/admin/connexion');
}

/* ---------- Mise à jour du site public ---------- */

/**
 * Revalidation du site public, à appeler par le dashboard après chaque enregistrement.
 * Les Server Actions d'écriture (étapes 4 et 5) appelleront directement revalidateSite()
 * après avoir vérifié l'administratrice ; celle-ci sert aussi de bouton de secours.
 */
export async function revalidateSiteAction() {
  await requireAdmin();
  revalidateSite();
}
