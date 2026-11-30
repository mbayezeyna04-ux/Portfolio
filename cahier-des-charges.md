# Cahier des charges : portfolio de Seynabou Mbaye

Version du 30 novembre 2026. Ce document décrit le site public, le dashboard, les données et le déploiement. Les maquettes validées dans `reference/` font foi pour tout ce qui est visuel.

## 1. Objectifs

1. Montrer le travail de Seynabou à des clients potentiels (entreprises, institutions, entrepreneurs).
2. Recevoir des demandes de projet directement dans un dashboard, avec une alerte par email. Pas de redirection vers WhatsApp.
3. Permettre à Seynabou de gérer elle-même tout le contenu (projets, textes, images, FAQ, coordonnées) sans toucher au code.

Positionnement : « Graphiste | Brand Identity Designer ». Le web n'est pas proposé pour l'instant.

## 2. Comptes et prérequis

| Service | Rôle | Statut |
|---|---|---|
| GitHub (`mbayezeyna04-ux/Portfolio`) | Code source | Prêt |
| Netlify | Hébergement et mise en ligne | Compte créé |
| Supabase | Base de données, connexion, stockage des images | À créer avant l'étape 2 |
| Resend | Envoi des emails | À créer avant l'étape 3 |
| Nom de domaine (par exemple seynaboumbaye.com) | Adresse du site et envoi d'emails | Recommandé, voir 8.3 |

## 3. Identité visuelle

- **Police :** Urbanist.
- **Palette :** Onyx `#000000`, cartes `#141414`, Charcoal `#2B2B2B`, Paper White `#FFFFFF`, Dark Azure `#00638E` (accent), Light Azure `#BFD8E3`, dégradé de marque du noir vers l'azur clair.
- **Modes :** sombre et clair, bouton de bascule, choix mémorisé, préférence du système par défaut, aucun flash au chargement.
- **Couleur d'accent** réglable dans le dashboard (Paramètres).
- **Effet verre dépoli** sur la barre de navigation, le menu mobile, la barre de filtres et les cartes du process, avec un fond plein si le navigateur ne le gère pas.
- **Icônes :** famille moderne au trait fin, jamais d'emojis.
- **Curseur personnalisé** sur ordinateur uniquement : un point qui devient un disque sur les liens et une étiquette « Voir le projet » sur les projets.
- **Mouvements réduits :** toutes les animations respectent `prefers-reduced-motion`.

## 4. Site public

### 4.1 Pages et adresses

| Page | Adresse |
|---|---|
| Accueil | `/` |
| Réalisations | `/realisations` |
| Page projet | `/realisations/[slug]` |
| À propos | `/a-propos` |
| Contact (« Démarrer un projet ») | `/contact` |
| Mentions légales | `/mentions-legales` |
| Page introuvable | 404 personnalisée |

### 4.2 Éléments communs

- **Barre de navigation :** pastille flottante en verre dépoli. À gauche, « Seynabou Mbaye » en texte, sans logo. Au centre, Accueil, Réalisations et À propos. À droite, le bouton « Démarrer un projet » et le bouton clair / sombre. Elle se rétracte quand on descend (nom, mode, menu), se redéploie quand on remonte ou au clic. Sur mobile, le bouton menu ouvre une liste en verre.
- **Liens et boutons :** texte qui roule au survol. Boutons en rectangles arrondis : plein pour l'action principale, contour pour l'action secondaire.
- **Pied de page :** copyright, lien « Mentions légales », icônes Instagram, Behance et LinkedIn.
- **Bloc final** sur plusieurs pages : « Faisons parler votre marque », sur le dégradé de marque, avec le bouton « Démarrer un projet ».

### 4.3 Accueil

1. **Écran d'ouverture :**
   - ton nom en très grand ;
   - le métier « Graphiste | Brand Identity Designer » ;
   - l'accroche « Votre marque n'a qu'un regard pour convaincre. Je fais en sorte qu'il compte. » ;
   - les boutons « Voir les projets » et « Me contacter » ;
   - la photo détourée à droite.
2. **Ruban animé :** cinq tracés en dégradé qui se dessinent et s'effacent en se chevauchant, sans jamais laisser l'écran vide. Ils passent devant la photo mais derrière le texte, restent dans l'écran d'accueil sans être coupés, et s'effacent dans le fondu bas.
3. **« Projets phares » :** titre de taille moyenne, avec un faisceau lumineux qui le balaie. Les projets mis en avant défilent en bandeau, qui se met en pause au survol.
4. **Services :** petite étiquette « Services », puis Identité visuelle, Logo, Packaging et Social Media, chacun avec une icône azur et sa description.
5. **« Comment je travaille » :** six étapes en cartes empilées en verre (Rencontre, Devis et lancement, Recherche, Création, Ajustements, Livraison), avec une introduction et un délai.
6. **Bloc final.**

### 4.4 Réalisations

- Grille de projets avec une barre de filtres fixe en verre : « Tout », puis les catégories qui ont au moins un projet publié.
- Au clic sur un filtre, la page remonte au début de la grille.
- Sur mobile, les filtres tiennent sur une ligne qui défile de côté.
- Une catégorie sans projet publié est masquée automatiquement.

### 4.5 Page projet

- Titre, image de couverture, catégories, date, « Réalisé par ».
- Mention discrète « Réalisé au sein du Label des Créatifs » pour les projets concernés (champ du projet).
- Rubriques « Le contexte » et « Ce que j'ai fait », galerie d'images, lien vers le projet suivant.

### 4.6 À propos

- Photo à gauche, titre et texte de présentation validé à droite, avec les mots qui s'allument au défilement.
- **Compétences :** trois cartes avec icône et étiquettes (Identité de marque, Supports, Communication).
- **Outils :** quatre tuiles qui se retournent (Ai, Ae, Ps, Id).
- Pas de partie Formation.

### 4.7 Contact

- **Formulaire :**
  - champs Nom *, Email *, Téléphone, Type de projet *, Message * ;
  - la phrase « Les champs marqués d'un * sont obligatoires » ;
  - la phrase sur l'usage des données, avec un lien vers les mentions légales ;
  - des messages d'erreur clairs.
- **Coordonnées avec icônes :** email, Instagram, Behance, LinkedIn, et une mention WhatsApp discrète sans lien.
- **FAQ :** questions dépliables, modifiables dans le dashboard.

### 4.8 Mentions légales

Éditrice, hébergeur (Netlify), données personnelles (loi sénégalaise n° 2008-12), cookies, propriété intellectuelle. Le texte est à faire vérifier avant la mise en ligne.

### 4.9 Référencement et partage

- Titre et description propres à chaque page, modifiables dans le dashboard pour l'accueil.
- Image de partage Open Graph (1200 × 630) pour WhatsApp et LinkedIn.
- Icône d'onglet « SM » en azur.
- `sitemap.xml` et `robots.txt`. Le dashboard est exclu de l'indexation.

## 5. Dashboard (`/admin`)

Accès réservé à Seynabou, par email et mot de passe (Supabase Auth). Même identité que le site : Urbanist, palette azur, mode clair / sombre, couleur d'accent partagée.

### 5.1 Menu

Tableau de bord, Projets, Médiathèque, Contenu du site, Messages (badge rouge pour les nouveaux), Agenda (badge pour les retards), Statistiques (V2), Paramètres. En bas : bascule de mode, « Voir mon site », « Se déconnecter ».

### 5.2 Tableau de bord

- Alerte des nouveaux messages.
- Chiffres : projets publiés, brouillons, nouveaux messages, images.
- Carte « Aujourd'hui » avec les tâches du jour et les retards, cochables directement.
- Dernières modifications.
- Projets mis en avant sur l'accueil.

### 5.3 Projets

- Liste avec recherche, filtre par catégorie et par statut, réorganisation par glisser-déposer (ou par flèches sur mobile).
- Pour chaque projet : publier ou passer en brouillon, mettre en avant sur l'accueil (4 au maximum), modifier, dupliquer, mettre à la corbeille.
- **Formulaire du projet :**
  - titre, plusieurs catégories (au moins une), mois et année ;
  - type de projet (Client réel, Projet personnel, Projet d'école, Concept, À préciser), client, mention de l'agence ;
  - contexte, ce que j'ai fait ;
  - image de couverture et galerie ordonnée ;
  - aperçu en direct de la carte.
- **Catégories :** renommer, réordonner, ajouter, supprimer.
- **Corbeille :** les projets supprimés y restent 30 jours, avec restauration possible.
- Garde-fou « Quitter sans enregistrer ? » et annulation des actions par un toast « Annuler ».

### 5.4 Médiathèque

- Envoi par glisser-déposer, avec compression automatique en WebP dans le navigateur.
- Description de chaque image (texte alternatif), indication des images non utilisées.
- Suppression bloquée si l'image est utilisée.

### 5.5 Contenu du site

Onglets :
- **Page d'accueil :** nom, métier, accroche, boutons, services, avec un aperçu en direct.
- **Comment je travaille :** introduction, délai, six étapes, et un bandeau « À vérifier » tant que la case de vérification n'est pas cochée.
- **Questions fréquentes :** modifier, ajouter, supprimer, réordonner, avec un bandeau « À vérifier ».
- **À propos :** texte de présentation, compétences par carte, outils.
- **Photos :** photo de l'accueil et photo de la page À propos.

### 5.6 Messages

- Liste des demandes avec statut : Nouveau, Lu, Répondu, Archivé.
- Lecture du message, coordonnées, type de projet.
- Bouton « Répondre par email » (ouvre la messagerie), notes internes.

### 5.7 Agenda (to do list privée)

- Ajout rapide d'une tâche et de son jour.
- Vues Semaine (par défaut) et Mois. Sur téléphone, liste jour par jour.
- Pour chaque tâche : heure, étiquette (Projet client, Rendez-vous, Portfolio, Personnel), drapeau Urgent, lien vers un projet ou un message, note.
- Cocher, glisser d'un jour à l'autre, annuler. Les retards sont affichés en rouge sur aujourd'hui.

### 5.8 Paramètres

- Coordonnées affichées sur le site (email, Instagram, Behance, LinkedIn, WhatsApp).
- Alertes de nouveaux messages : activation et email de réception.
- Email de confirmation au client : activation et texte, avec la variable `{prénom}`.
- Couleur d'accent, avec un retour à l'azur par défaut.
- Référencement Google : titre, description et aperçu.
- Changement de mot de passe.

### 5.9 Statistiques (V2)

Visites et pages les plus vues, plus tard, avec un outil respectueux de la vie privée (Netlify Analytics ou Plausible).

## 6. Données (Supabase)

| Table | Contenu principal |
|---|---|
| `admins` | `user_id` des comptes autorisés à gérer le site |
| `categories` | `id`, `name`, `position` |
| `projects` | `id`, `slug`, `title`, `client`, `type`, `agency_credit`, `month`, `year`, `context`, `work`, `cover_media_id`, `published`, `featured`, `position`, `deleted_at`, dates |
| `project_categories` | `project_id`, `category_id` |
| `project_images` | `project_id`, `media_id`, `position` |
| `media` | `id`, `path`, `name`, `alt`, `width`, `height`, `size`, `created_at` |
| `site_content` | `key` (home, process, faq, about, photos), `value` (JSON), `verified` |
| `messages` | `id`, `name`, `email`, `phone`, `project_type`, `body`, `status`, `notes`, `created_at` |
| `tasks` | `id`, `title`, `date`, `time`, `tag`, `urgent`, `note`, `link_type`, `link_id`, `done`, `created_at` |
| `settings` | Une seule ligne : coordonnées, alertes, email de confirmation, couleur d'accent, SEO |

- **Stockage :** un bucket `media`, en lecture publique et en écriture réservée à l'administratrice.
- **Sécurité (RLS) :**
  - lecture publique des seuls projets publiés et non supprimés, et du contenu du site ;
  - tout le reste est réservé aux comptes présents dans `admins` ;
  - les messages ne sont jamais lisibles publiquement.
- **Corbeille :** suppression définitive automatique après 30 jours (tâche planifiée Supabase ou nettoyage à la connexion).
- **Mise à jour du site :** à chaque enregistrement dans le dashboard, revalidation des pages concernées, pour que le site public change immédiatement sans redéploiement.

## 7. Formulaire de contact et emails

1. Le formulaire envoie les données à une route serveur Next.js.
2. La route valide les champs, ignore les robots (champ piège) et limite les envois répétés.
3. Elle enregistre le message dans `messages`, avec le statut « Nouveau ».
4. Elle envoie l'alerte à Seynabou via Resend, si les alertes sont activées.
5. Elle envoie l'email de confirmation au client, si l'option est activée et qu'un domaine est vérifié dans Resend.
6. Le site affiche un message de confirmation clair, ou une erreur compréhensible.

## 8. Déploiement

### 8.1 Netlify

- Le site est relié au dépôt GitHub, avec un déploiement automatique à chaque push sur `main`.
- Le fichier `netlify.toml` est adapté à Next.js.
- Le plan gratuit autorise l'usage commercial et donne 300 crédits par mois : il vaut mieux regrouper les modifications plutôt que pousser dix petits changements.

### 8.2 Variables d'environnement (Netlify, jamais dans le code)

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Adresse du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publique Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé secrète, côté serveur uniquement |
| `RESEND_API_KEY` | Clé secrète Resend |
| `EMAIL_FROM` | Adresse d'envoi des emails |
| `NEXT_PUBLIC_SITE_URL` | Adresse finale du site |

### 8.3 Nom de domaine

- Sans domaine, l'adresse est du type `seynaboumbaye.netlify.app`, et Resend ne peut envoyer des emails qu'à l'adresse de Seynabou. L'alerte fonctionne, mais pas l'email de confirmation au client.
- Avec un domaine (environ 10 à 15 dollars par an), le site a une adresse professionnelle et Resend peut écrire aux clients.
- **Recommandation :** acheter le domaine avant l'étape 3.

## 9. À faire avant la mise en ligne

- [ ] Accord du Label des Créatifs pour citer ses clients (Drilleex, WaterLeaf, Tradition, Arzikin Haske, déjeuner des 50 CEO).
- [ ] Vraies coordonnées dans les Paramètres.
- [ ] Vérification du process et de la FAQ (cases « J'ai vérifié »).
- [ ] Relecture des mentions légales.
- [ ] Textes réels des projets, à partir du rapport de stage, et type « Client réel ».
- [ ] Formation 90 jours présenté comme « Concept » ou retiré.
- [ ] Ajout des projets Arzikin Haske, TDR, Tradition et déjeuner des 50 CEO, avec leurs visuels.
- [ ] Test complet du formulaire : message reçu dans le dashboard, alerte reçue, confirmation reçue.
- [ ] Test sur téléphone, dans les deux modes.

## 10. Hors périmètre pour l'instant

- Offre web (sites internet) : à rajouter quand un premier projet web sera prêt.
- Statistiques de visites (V2).
- Prise de rendez-vous en ligne (V2).
- Version anglaise.
