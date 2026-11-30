import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createSessionClient } from '@/lib/supabase/server';

/*
 * Arrivée depuis le lien « Mot de passe oublié » reçu par email.
 * Ouvre une session, puis envoie vers la page de nouveau mot de passe.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;

  try {
    const sb = await createSessionClient();
    const { error } = code
      ? await sb.auth.exchangeCodeForSession(code)
      : tokenHash && type
        ? await sb.auth.verifyOtp({ token_hash: tokenHash, type })
        : { error: new Error('lien incomplet') };
    if (!error) return NextResponse.redirect(`${origin}/admin/nouveau-mot-de-passe`);
  } catch {
    // Lien expiré, déjà utilisé ou ouvert dans un autre navigateur.
  }
  return NextResponse.redirect(`${origin}/admin/connexion?erreur=lien`);
}
