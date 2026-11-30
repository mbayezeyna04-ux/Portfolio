# Portfolio de Seynabou Mbaye

Site de Seynabou Mbaye, Graphiste | Brand Identity Designer. Next.js (App Router, TypeScript), hébergé sur Netlify.

## Lancer en local

Il faut Node.js 22 ou plus récent.

```bash
npm install
npm run dev
```

Le site s'ouvre sur http://localhost:3000. Pour tester la version finale : `npm run build` puis `npm start`.

## Modifier le contenu

Pour l'instant, tous les textes, projets, catégories, la FAQ et les coordonnées sont dans un seul fichier : `src/content/site.ts`.
Les images sont dans `public/images/`. À l'étape 3, ce contenu passera dans Supabase et se modifiera depuis le dashboard.

Les maquettes validées sont dans `reference/` : elles ne doivent jamais être modifiées.

## Déployer

Chaque envoi sur la branche `main` de GitHub déclenche un déploiement automatique sur Netlify (réglages dans `netlify.toml`).
La variable `NEXT_PUBLIC_SITE_URL` (voir `.env.example`) indique l'adresse finale du site, à renseigner dans Netlify : Project configuration, puis Environment variables.
