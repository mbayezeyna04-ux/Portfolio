# CLAUDE.md : instructions permanentes du projet

Ce fichier est lu automatiquement par Claude Code au début de chaque session. Il résume les règles du projet. Le détail complet est dans `cahier-des-charges.md`.

## Le projet

Site portfolio de **Seynabou Mbaye**, graphiste et Brand Identity Designer basée à Dakar, avec un dashboard privé pour gérer tout le contenu sans toucher au code.

- Dépôt GitHub : `mbayezeyna04-ux/Portfolio`
- Hébergement : Netlify (pas Vercel)
- Base de données, connexion et stockage des images : Supabase
- Envoi des emails : Resend

## Fichiers de référence (ne jamais les modifier)

- `reference/portfolio-seynabou-apercu_10.html` : maquette validée du site public. Référence absolue pour le design, les textes, les animations et les comportements.
- `reference/dashboard-seynabou-apercu_4.html` : maquette validée du dashboard.
- Si un fichier est encore à la racine du dépôt, le déplacer dans `reference/` sans le modifier.

Le résultat doit être visuellement et fonctionnellement identique à ces maquettes. En cas de doute, la maquette fait foi, puis le cahier des charges.

## Stack technique

- Next.js (dernière version stable, App Router) et TypeScript.
- CSS global et CSS Modules, en reprenant les styles des maquettes. Pas de Tailwind, pas de bibliothèque d'interface, pas de bibliothèque d'animation.
- Police Urbanist via `next/font/google`.
- Supabase : `@supabase/supabase-js` et `@supabase/ssr`.
- Resend pour les emails.
- Images : `next/image`, compression en WebP côté navigateur avant envoi dans le dashboard.

## Règles de contenu

- Tout le site est en français. Ne réécris jamais un texte validé sans qu'on te le demande.
- Jamais de tiret long (caractère Unicode U+2014) dans les textes : utilise deux-points, virgules ou parenthèses.
- Jamais d'emojis. Uniquement des icônes modernes au trait fin (celles des maquettes, famille Tabler outline).
- Le métier affiché est « Graphiste | Brand Identity Designer ». Le web n'est pas proposé pour l'instant : n'ajoute aucune mention de sites web.

## Règles de design

- Deux modes, sombre et clair, sans flash au chargement. Mode mémorisé dans `localStorage`, préférence système par défaut.
- Palette : Onyx `#000`, Charcoal `#2B2B2B`, Paper White `#FFF`, Dark Azure `#00638E`, Light Azure `#BFD8E3`. La couleur d'accent est réglable dans le dashboard.
- Responsive de 360 px à 1920 px, sans aucun débordement horizontal.
- Respect de `prefers-reduced-motion` comme dans la maquette.
- Accessibilité : textes alternatifs, `aria-label` sur les boutons à icône, focus visible, contrastes de la maquette.

## Règles de sécurité

- Jamais de clé secrète (`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`) dans le code envoyé au navigateur ni dans le dépôt. Uniquement dans les variables d'environnement Netlify et dans `.env.local` (ignoré par Git).
- Row Level Security activée sur toutes les tables Supabase.
- Le dashboard (`/admin`) est réservé à l'administratrice connectée et exclu de Google (`noindex`).
- Le formulaire de contact passe par une route serveur, avec validation, champ piège anti-robot et limitation du nombre d'envois.

## Base de données (Supabase)

- Le projet Supabase est relié à ce dépôt par l'intégration GitHub de Supabase : à chaque push sur `main`, les nouveaux fichiers de `supabase/migrations/` sont appliqués automatiquement à la base de production. Aucun SQL n'est collé à la main.
- **Ne jamais modifier une migration déjà poussée sur `main`.** Tout changement de base passe par un nouveau fichier `supabase/migrations/AAAAMMJJHHMMSS_nom.sql`, daté après le dernier.
- `seed.sql` n'est pas appliqué en production : tout contenu à insérer passe aussi par une migration.
- Les droits ne sont pas donnés automatiquement aux nouvelles tables : chaque nouvelle table a sa RLS activée, ses règles et ses `GRANT` explicites, au strict nécessaire.
- Le contenu de secours `src/content/site.ts` est affiché si Supabase est absent ou ne répond pas : le build ne doit jamais échouer à cause de Supabase.

## Façon de travailler

- Le quota du compte est limité : travaille efficacement, sans explorations inutiles, sans refontes successives, sans fichiers d'exemple.
- Une session = une étape du fichier `prompts.md`. Ne fais pas les étapes suivantes en avance.
- Lance `npm run build` à la fin de chaque session et corrige uniquement les erreurs signalées.
- Commits clairs en français. Pousse sur `main`, ou crée une pull request si ce n'est pas possible.
- Termine chaque session par un résumé court en français : ce qui est fait, ce qui diffère de la maquette et pourquoi, ce qu'il faut vérifier, et ce que Seynabou doit faire ensuite.
