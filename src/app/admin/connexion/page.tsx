import type { Metadata } from 'next';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Connexion' };

const ERRORS: Record<string, string> = {
  lien: "Ce lien n'est plus valide. Demande un nouveau lien, puis ouvre-le dans ce même navigateur.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { erreur } = await searchParams;
  return (
    <div className="login">
      <LoginForm initialError={erreur ? ERRORS[erreur] : undefined} />
    </div>
  );
}
