import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { fetchWithTimeout, isSupabaseConfigured, supabasePublicKey, supabaseUrl } from '@/lib/supabase/env';

/*
 * Protection du dashboard (Next.js 16 appelle « proxy » l'ancien middleware).
 * Toutes les pages /admin exigent une session d'un compte présent dans la table admins,
 * sauf la page de connexion et le retour du lien « Mot de passe oublié ».
 * Le site public n'est pas concerné (voir matcher).
 */

const PUBLIC_PATHS = ['/admin/connexion', '/admin/auth/callback'];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.includes(pathname);
  let response = NextResponse.next({ request });

  const finish = (res: NextResponse) => {
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
  };
  const redirectTo = (path: string) => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = '';
    const res = NextResponse.redirect(url);
    // Conserve les cookies de session éventuellement rafraîchis.
    response.cookies.getAll().forEach((c) => res.cookies.set(c));
    return finish(res);
  };

  if (!isSupabaseConfigured()) return isPublic ? finish(response) : redirectTo('/admin/connexion');

  const supabase = createServerClient(supabaseUrl(), supabasePublicKey(), {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet, headers) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
    global: { fetch: fetchWithTimeout },
  });

  let isAdmin = false;
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase.from('admins').select('user_id').eq('user_id', user.id).maybeSingle();
      isAdmin = !!data;
    }
  } catch {
    isAdmin = false;
  }

  if (!isAdmin && !isPublic) return redirectTo('/admin/connexion');
  if (isAdmin && pathname === '/admin/connexion') return redirectTo('/admin');
  return finish(response);
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
