import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { PasswordForm } from './PasswordForm';

export const metadata: Metadata = { title: 'Nouveau mot de passe' };

/* Après le lien « Mot de passe oublié » : choix d'un nouveau mot de passe. */
export default async function NewPasswordPage() {
  await requireAdmin();
  return (
    <div className="login">
      <PasswordForm />
    </div>
  );
}
