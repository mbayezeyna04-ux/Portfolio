'use client';

import { useActionState } from 'react';
import { sendResetLink, signIn, type FormState } from '../actions';

/* Connexion à l'espace d'administration (maquette : écran « Connexion »). */
export function LoginForm({ initialError }: { initialError?: string }) {
  const [login, loginAction, loggingIn] = useActionState<FormState, FormData>(signIn, {});
  const [reset, resetAction, resetting] = useActionState<FormState, FormData>(sendResetLink, {});
  const error = login.error ?? reset.error ?? (login.ok || reset.ok ? undefined : initialError);
  // L'email reste rempli après une erreur ou une demande de lien.
  const email = login.email ?? reset.email ?? '';

  return (
    <form className="card" action={loginAction} noValidate>
      <h1>Connexion</h1>
      <p className="sub" style={{ marginBottom: 22 }}>
        Espace d&apos;administration de ton portfolio.
      </p>
      <div className="f">
        <label htmlFor="le">Email</label>
        <input id="le" name="email" type="email" autoComplete="username" placeholder="ton.email@exemple.com" defaultValue={email} key={email} required />
      </div>
      <div className="f">
        <label htmlFor="lp">Mot de passe</label>
        <input id="lp" name="password" type="password" autoComplete="current-password" required />
      </div>
      <p className="fmsg bad" role="alert" hidden={!error}>
        {error}
      </p>
      <p className="fmsg ok" role="status" hidden={!reset.ok}>
        {reset.ok}
      </p>
      <button className="btn p" type="submit" disabled={loggingIn} style={{ width: '100%', justifyContent: 'center', height: 46 }}>
        Se connecter
      </button>
      <p style={{ textAlign: 'center', margin: '16px 0 0' }}>
        <button className="linkbtn" type="submit" formAction={resetAction} formNoValidate disabled={resetting}>
          Mot de passe oublié ?
        </button>
      </p>
    </form>
  );
}
