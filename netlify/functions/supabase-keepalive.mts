/*
 * Fonction planifiée Netlify : une petite lecture Supabase chaque jour,
 * pour que le projet Supabase gratuit ne se mette pas en pause après
 * une semaine sans activité.
 *
 * Aucune clé n'est écrite ici : l'adresse et la clé publique (publishable,
 * ou anon pour les anciennes clés) sont lues dans les variables
 * d'environnement de Netlify. Seule la clé publique est utilisée.
 */

export default async () => {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim().replace(/\/$/, '');
  const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

  if (!url || !key) {
    console.log('Supabase non configuré : rien à faire.');
    return new Response('non configuré', { status: 200 });
  }

  try {
    const res = await fetch(`${url}/rest/v1/site_content?select=key&limit=1`, {
      // Anciennes clés (JWT « anon ») : elles vont aussi dans Authorization. Nouvelles clés : apikey seulement.
      headers: key.startsWith('eyJ') ? { apikey: key, Authorization: `Bearer ${key}` } : { apikey: key },
      signal: AbortSignal.timeout(10000),
    });
    console.log(`Lecture Supabase : ${res.status}`);
    return new Response(`Supabase : ${res.status}`, { status: 200 });
  } catch (e) {
    console.error('Lecture Supabase impossible :', e instanceof Error ? e.message : e);
    return new Response('erreur', { status: 500 });
  }
};

// Tous les jours (minuit UTC).
export const config = {
  schedule: '@daily',
};
