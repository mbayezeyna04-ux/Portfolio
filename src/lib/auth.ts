import 'server-only';
import { redirect } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured } from './supabase/env';
import { createSessionClient } from './supabase/server';

/** Compte connecté s'il est présent dans la table admins, sinon null. */
export async function getAdminUser(): Promise<User | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const sb = await createSessionClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return null;
    const { data } = await sb.from('admins').select('user_id').eq('user_id', user.id).maybeSingle();
    return data ? user : null;
  } catch {
    return null;
  }
}

/** À appeler en tête de chaque page et Server Action du dashboard. */
export async function requireAdmin(): Promise<User> {
  const user = await getAdminUser();
  if (!user) redirect('/admin/connexion');
  return user;
}
