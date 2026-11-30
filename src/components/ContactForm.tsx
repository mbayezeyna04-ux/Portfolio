'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Roll } from './Roll';

type Field = 'fn' | 'fe' | 'fk' | 'fm';

/* Formulaire de contact. Pour l'instant (étape 1), un envoi valide affiche le même message que la maquette. */
export function ContactForm({
  projectTypes,
  successTitle,
  successText,
}: {
  projectTypes: string[];
  successTitle: string;
  successText: string;
}) {
  const [values, setValues] = useState({ fn: '', fe: '', ft: '', fk: '', fm: '' });
  const [bad, setBad] = useState<Field | null>(null);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const change = (id: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [id]: e.target.value }));
    if (id !== 'ft') {
      if (bad === id) setBad(null);
      setError('');
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    let m = '';
    let b: Field | null = null;
    if (!values.fn.trim()) [m, b] = ['Indiquez votre nom.', 'fn'];
    else if (!/^\S+@\S+\.\S+$/.test(values.fe.trim())) [m, b] = ['Indiquez une adresse email valide.', 'fe'];
    else if (!values.fk) [m, b] = ['Choisissez le type de projet.', 'fk'];
    else if (values.fm.trim().length < 10) [m, b] = ['Décrivez votre projet en quelques mots.', 'fm'];
    setBad(b);
    setError(m);
    if (!m) setSent(true);
    else document.getElementById(b as string)?.focus();
  };

  const cls = (id: Field) => (bad === id ? 'bad' : undefined);
  const inv = (id: Field) => (bad === id ? true : undefined);

  return (
    <form className="cf rv" id="cf" noValidate onSubmit={submit}>
      <p className="reqn">
        Les champs marqués d&apos;un <span className="req">*</span> sont obligatoires.
      </p>
      <div className="two2">
        <div>
          <label htmlFor="fn">
            Nom <span className="req" aria-hidden="true">*</span>
          </label>
          <input id="fn" name="name" autoComplete="name" placeholder="Votre nom" required aria-required="true" aria-invalid={inv('fn')} className={cls('fn')} value={values.fn} onChange={change('fn')} />
        </div>
        <div>
          <label htmlFor="fe">
            Email <span className="req" aria-hidden="true">*</span>
          </label>
          <input id="fe" name="email" type="email" autoComplete="email" placeholder="vous@exemple.com" required aria-required="true" aria-invalid={inv('fe')} className={cls('fe')} value={values.fe} onChange={change('fe')} />
        </div>
      </div>
      <div className="two2">
        <div>
          <label htmlFor="ft">Téléphone</label>
          <input id="ft" name="phone" type="tel" autoComplete="tel" placeholder="+221" value={values.ft} onChange={change('ft')} />
        </div>
        <div>
          <label htmlFor="fk">
            Type de projet <span className="req" aria-hidden="true">*</span>
          </label>
          <select id="fk" name="projectType" required aria-required="true" aria-invalid={inv('fk')} className={cls('fk')} value={values.fk} onChange={change('fk')}>
            <option value="">Choisir</option>
            {projectTypes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="fm">
          Votre message <span className="req" aria-hidden="true">*</span>
        </label>
        <textarea id="fm" name="message" required aria-required="true" aria-invalid={inv('fm')} className={cls('fm')} rows={6} placeholder="Votre activité, ce dont vous avez besoin, vos délais." value={values.fm} onChange={change('fm')} />
      </div>
      <p className="consent">
        En envoyant ce message, vous acceptez que vos informations soient utilisées uniquement pour vous répondre.{' '}
        <Link href="/mentions-legales">En savoir plus</Link>
      </p>
      <p className="err" id="ferr" role="alert">
        {error}
      </p>
      <button className="btn pri send" type="submit" disabled={sent}>
        <Roll>Envoyer le message</Roll>
      </button>
      <div className="ok" id="fok" hidden={!sent} role="status">
        <b>{successTitle}</b>
        <p>{successText}</p>
      </div>
    </form>
  );
}
