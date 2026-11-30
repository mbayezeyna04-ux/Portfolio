'use client';

import { useActionState } from 'react';
import { updatePassword, type FormState } from '../actions';

export function PasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(updatePassword, {});
  return (
    <form className="card" action={action} noValidate>
      <h1>Nouveau mot de passe</h1>
      <p className="sub" style={{ marginBottom: 22 }}>
        Au moins 10 caractères. Mélange lettres, chiffres et symboles.
      </p>
      <div className="f">
        <label htmlFor="np">Nouveau mot de passe</label>
        <input id="np" name="password" type="password" autoComplete="new-password" minLength={10} required />
      </div>
      <div className="f">
        <label htmlFor="nc">Confirmer le mot de passe</label>
        <input id="nc" name="confirm" type="password" autoComplete="new-password" minLength={10} required />
      </div>
      <p className="fmsg bad" role="alert" hidden={!state.error}>
        {state.error}
      </p>
      <button className="btn p" type="submit" disabled={pending} style={{ width: '100%', justifyContent: 'center', height: 46 }}>
        Enregistrer
      </button>
    </form>
  );
}
