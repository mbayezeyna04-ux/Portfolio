# Portfolio de Seynabou Mbaye

Site de Seynabou Mbaye, Graphiste | Brand Identity Designer. Next.js (App Router, TypeScript), hébergé sur Netlify, avec Supabase pour la base de données, la connexion au dashboard et le stockage des images.

## Lancer en local

Il faut Node.js 22 ou plus récent.

```bash
npm install
npm run dev
```

Le site s'ouvre sur http://localhost:3000. Pour tester la version finale : `npm run build` puis `npm start`.
Sans fichier `.env.local`, le site affiche le contenu de secours (voir plus bas). Pour lire la vraie base, copie `.env.example` en `.env.local` et remplis-le.

## Où se trouve le contenu

- Le contenu (projets, textes, photos, coordonnées) est dans Supabase et se modifiera depuis le dashboard (`/admin`).
- `src/content/site.ts` est le **contenu de secours** : il s'affiche si Supabase n'est pas configuré ou ne répond pas. Le site ne tombe donc jamais en panne à cause de la base.
- Les images d'origine sont dans `public/images/`. Les nouvelles images envoyées depuis le dashboard iront dans le stockage Supabase (bucket `media`).
- Les maquettes validées sont dans `reference/` : elles ne doivent jamais être modifiées.

## Déployer

Chaque envoi sur la branche `main` de GitHub déclenche deux choses automatiquement :
- Netlify reconstruit et met en ligne le site (réglages dans `netlify.toml`) ;
- Supabase applique à la base les nouveaux fichiers de `supabase/migrations/`.

Une fois en ligne, le site se met à jour tout seul après chaque enregistrement dans le dashboard, sans redéploiement.

Un envoi qui ne modifie que des fichiers `.md` (comme ce README ou `prompts.md`) ou le dossier `reference/` ne relance pas de mise en ligne Netlify : il ne coûte aucun crédit.

## Le dashboard

Adresse : `/admin` (connexion obligatoire).

- **Projets** : liste avec recherche et filtres, ordre par glisser-déposer (flèches sur téléphone), publication, mise en avant sur l'accueil (4 au maximum), duplication, corbeille (30 jours), catégories, export (tableur ou sauvegarde complète, bouton « Exporter »).
- **Médiathèque** : envoi d'images par glisser-déposer, allégées et converties en WebP avant l'envoi, description de chaque image pour Google et les personnes malvoyantes.
- **Tableau de bord** : nouveaux messages, chiffres clés, tâches du jour et retards, dernières modifications, projets mis en avant.
- **Contenu du site** : textes de l'accueil (avec aperçu en direct), « Comment je travaille », questions fréquentes, À propos, photos, mentions légales.
- **Agenda** : to do list privée, vues Semaine et Mois, ajout rapide, glisser une tâche d'un jour à l'autre. Jamais visible sur le site.
- **Paramètres** : coordonnées, alertes, email de confirmation, couleur d'accent, référencement Google, mot de passe.
- Chaque enregistrement met le site public à jour immédiatement.
- **Messages** : demandes du formulaire de contact, recherche, statuts, notes internes.
- **Statistiques** : pages vues, projets les plus vus, messages reçus sur 30 jours. Comptées sans cookie ni adresse IP (empreinte qui change chaque jour), robots et visites de Seynabou exclus.

## Installer le dashboard comme une application

Le dashboard s'installe comme une application (icône « SM », ouverture en plein écran, sans barre d'adresse). Rien à télécharger dans un store.

- **iPhone ou iPad** : ouvre `https://seynaboumbaye.netlify.app/admin` dans **Safari**, touche le bouton **Partager** (le carré avec une flèche), puis **Sur l'écran d'accueil**, puis **Ajouter**.
- **Android** : ouvre la même adresse dans **Chrome**, touche **⋮** en haut à droite, puis **Installer l'application** (ou **Ajouter à l'écran d'accueil**).
- **Mac ou PC avec Chrome** : ouvre la même adresse, puis clique sur l'icône d'installation à droite de la barre d'adresse (un écran avec une flèche), puis **Installer**. L'application apparaît dans le Dock ou la barre des tâches.
- **Mac avec Safari** : ouvre la même adresse, puis menu **Fichier**, puis **Ajouter au Dock**.

Connecte-toi une première fois dans l'application installée. Le lien « Mot de passe oublié » reçu par email s'ouvre dans le navigateur : termine le changement là, puis reviens dans l'application.

## Brancher Supabase

Cette partie se fait une seule fois. Suis les étapes dans l'ordre.

### 1. Vérifier que la base a bien été créée

Les migrations sont appliquées automatiquement quelques minutes après l'envoi sur `main`.

1. Ouvre ton projet sur supabase.com.
2. Va dans **Database**, puis **Migrations**. Tu dois voir trois lignes : `schema`, `administratrices` et `contenu`.
3. Va dans **Table Editor** : tu dois voir les tables `projects`, `categories`, `media`, `site_content`, `settings`, `messages`, `tasks`, `admins` et `admin_allowlist`. La table `projects` contient 14 projets.
4. Si rien n'apparaît, ouvre **Integrations**, puis **GitHub** (ou la page **Branches**) : le journal du dernier déploiement indique l'erreur. Copie-la et donne-la à Claude Code.

### 2. Fermer les inscriptions publiques

Personne ne doit pouvoir se créer un compte tout seul.

1. Va dans **Authentication**, puis **Sign In / Providers**.
2. Désactive **Allow new users to sign up**, puis enregistre (**Save changes**).
3. Laisse le fournisseur **Email** activé : c'est lui qui permet ta connexion.

### 3. Créer ton compte administratrice

1. Va dans **Authentication**, puis **Users**, puis **Add user**, puis **Create new user**.
2. Email : `mbayezeyna04@gmail.com` (c'est le seul email autorisé à gérer le site).
3. Mot de passe : au moins 10 caractères, avec des lettres, des chiffres et des symboles. Note-le dans un gestionnaire de mots de passe.
4. Coche **Auto Confirm User**, puis clique sur **Create user**.

Le compte devient administratrice automatiquement. Pour le vérifier, ouvre la table `admins` dans **Table Editor** : elle doit contenir une ligne.

### 4. Régler l'adresse du site dans Supabase

Elle sert au lien « Mot de passe oublié ».

1. Va dans **Authentication**, puis **URL Configuration**.
2. **Site URL** : `https://seynaboumbaye.netlify.app`, puis **Save changes**.
3. **Redirect URLs**, puis **Add URL** : `https://seynaboumbaye.netlify.app/admin/auth/callback`, puis enregistre.

Si un jour tu achètes un nom de domaine, il faudra refaire ces deux réglages avec la nouvelle adresse.

### 5. Copier les valeurs de Supabase vers Netlify

Dans Supabase, va dans **Project Settings** :
- **Data API** (ou le bouton **Connect** en haut de l'écran) : copie l'adresse **Project URL**, du type `https://xxxx.supabase.co` ;
- **API Keys** : copie la clé **Publishable key** (elle commence par `sb_publishable_`). Si ton projet n'affiche que les anciennes clés, copie la clé **anon public**.

Dans Netlify, ouvre ton projet, puis **Project configuration**, puis **Environment variables**, puis **Add a variable** pour chacune :

| Nom de la variable (à recopier exactement) | Valeur | Secrète ? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | Non |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (`sb_publishable_...`) | Non, elle est faite pour être publique |
| `NEXT_PUBLIC_SITE_URL` | `https://seynaboumbaye.netlify.app` | Non |

Avec l'ancienne clé « anon », nomme la variable `NEXT_PUBLIC_SUPABASE_ANON_KEY` à la place de `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

**La clé secrète** (`sb_secret_...`, ou l'ancienne `service_role`) est nécessaire au formulaire de contact. Ajoute-la sous le nom `SUPABASE_SECRET_KEY`, avec l'option **Contains secret values** cochée. Ne la donne jamais à personne, ni à Claude Code, et ne la mets jamais sur GitHub.

### 6. Relancer le déploiement Netlify

Les variables ne sont prises en compte qu'au prochain déploiement.

1. Dans Netlify, va dans **Deploys**.
2. Clique sur **Trigger deploy**, puis **Deploy project without cache** (ou **Clear cache and deploy site**).
3. Attends que le déploiement soit vert (**Published**).

### 7. Vérifier

- Le site public est identique à avant.
- Sur `https://seynaboumbaye.netlify.app/admin/connexion`, tu peux te connecter avec ton email et ton mot de passe. Tu arrives sur le tableau de bord provisoire.
- Le bouton **Se déconnecter** te ramène à la page de connexion.

## Formulaire de contact et emails (Resend)

Quand quelqu'un envoie le formulaire de la page Contact :
1. le message est enregistré et apparaît dans **Messages** du dashboard (statut Nouveau) ;
2. tu reçois une alerte par email, si elle est activée dans **Paramètres** ;
3. la personne reçoit un email de confirmation, si l'option est activée et qu'un domaine est vérifié dans Resend.

Si un email ne part pas, le message reste enregistré et le visiteur voit quand même la confirmation.
Le formulaire est protégé contre les robots (champ invisible) et limite les envois répétés (3 en 10 minutes, 10 par jour depuis une même connexion).

### Ce qui fonctionne avec ou sans nom de domaine

| | Sans domaine | Avec un domaine vérifié |
|---|---|---|
| Messages enregistrés dans le dashboard | Oui | Oui |
| Alerte à Seynabou | Oui, seulement vers l'email du compte Resend | Oui, vers n'importe quel email |
| Confirmation au client | Non (désactivée automatiquement) | Oui |

Sans domaine, mets dans **Paramètres**, « Email qui reçoit les alertes », l'email avec lequel tu as créé ton compte Resend.

### Variables à ajouter dans Netlify (Project configuration, puis Environment variables)

| Nom | Valeur | Secrète ? |
|---|---|---|
| `SUPABASE_SECRET_KEY` | Secret key de Supabase (Project Settings, puis API Keys) | Oui, cocher **Contains secret values** |
| `RESEND_API_KEY` | Clé Resend (API Keys, puis Create API key) | Oui, cocher **Contains secret values** |
| `EMAIL_FROM` | Seulement avec un domaine vérifié, par exemple `Seynabou Mbaye <contact@seynaboumbaye.com>` | Non |

Relance ensuite la mise en ligne (Deploys, puis Trigger deploy, sans cache).

### Vérifier un domaine dans Resend

1. Dans Resend, va dans **Domains**, puis **Add domain**. Écris ton domaine (par exemple `seynaboumbaye.com`) et choisis la région la plus proche (Europe).
2. Resend affiche quelques lignes « DNS » à recopier (de type TXT et MX). Garde cette page ouverte.
3. Ouvre le site où tu as acheté ton domaine (ou Netlify, dans **Domain management**, puis **DNS**, si ton domaine est géré par Netlify) et ajoute chaque ligne, exactement comme Resend l'indique : type, nom et valeur.
4. Reviens dans Resend et clique sur **Verify**. La vérification peut prendre de quelques minutes à quelques heures.
5. Quand le domaine est marqué **Verified**, ajoute `EMAIL_FROM` dans Netlify (voir le tableau ci-dessus) et relance la mise en ligne.

## Relier un nom de domaine (quand tu l'auras acheté)

1. **Netlify** : ouvre ton projet, puis **Domain management**, puis **Add a domain**. Écris ton domaine (par exemple `seynaboumbaye.com`), puis **Verify** et **Add domain**.
2. Netlify propose deux façons de le relier. La plus simple : **Set up Netlify DNS**. Netlify affiche alors 4 adresses de serveurs (« name servers ») à recopier sur le site où tu as acheté le domaine, à la place des siennes. Le changement peut prendre jusqu'à 24 heures.
3. Le certificat de sécurité (le cadenas HTTPS) s'active ensuite tout seul. Vérifie dans **Domain management**, puis **HTTPS**.
4. **Netlify** (Project configuration, puis Environment variables) : remplace la valeur de `NEXT_PUBLIC_SITE_URL` par `https://seynaboumbaye.com` (ton domaine, sans barre à la fin).
5. **Supabase** (Authentication, puis URL Configuration) : mets la même adresse dans **Site URL**, et ajoute `https://seynaboumbaye.com/admin/auth/callback` dans **Redirect URLs**.
6. **Resend** : vérifie le domaine (voir plus haut), puis ajoute `EMAIL_FROM` dans Netlify.
7. Relance la mise en ligne (Deploys, puis Trigger deploy, sans cache).

## Ce qui tourne tout seul

- **Corbeille** : chaque nuit, Supabase supprime définitivement les projets restés plus de 30 jours dans la corbeille (tâche `portfolio-vider-corbeille`, visible dans **Integrations**, puis **Cron**).
- **Réveil quotidien** : le projet Supabase gratuit se met en pause après une semaine sans activité. Une fonction planifiée Netlify (`netlify/functions/supabase-keepalive.mts`) fait une petite lecture chaque jour pour l'éviter. Elle est visible dans Netlify, dans **Logs**, puis **Functions**.

## Règles pour la base

Ne jamais modifier une migration déjà envoyée sur `main` : tout changement de base passe par un nouveau fichier dans `supabase/migrations/`.

_Dernière mise à jour : 30 novembre 2026._
