-- =====================================================================
-- Contenu initial du site, repris à l'identique de src/content/site.ts.
-- Les images de public/images/ sont enregistrées avec leur chemin /images/... ;
-- les nouvelles images envoyées depuis le dashboard iront dans le bucket « media ».
-- À exécuter une seule fois, sur une base vide.
-- =====================================================================

-- Images
insert into public.media (path, name, alt, width, height, size) values
  ('/images/projet-obsidian.webp', 'projet-obsidian.webp', 'Projet Obsidian', 1296, 836, 30428),
  ('/images/projet-ocea.webp', 'projet-ocea.webp', 'Projet OCEA', 1296, 836, 87762),
  ('/images/projet-maison-afrik.webp', 'projet-maison-afrik.webp', 'Projet Maison Afrik', 1296, 836, 98966),
  ('/images/projet-mourchid-tv.webp', 'projet-mourchid-tv.webp', 'Projet Mourchid TV', 1296, 836, 36344),
  ('/images/projet-luxa.webp', 'projet-luxa.webp', 'Projet Luxa', 1296, 836, 42402),
  ('/images/projet-luxa-2.webp', 'projet-luxa-2.webp', 'Projet Luxa, visuel', 612, 800, 19004),
  ('/images/projet-glow-spa.webp', 'projet-glow-spa.webp', 'Projet Glow Spa', 1296, 836, 66092),
  ('/images/projet-studio-horizon.webp', 'projet-studio-horizon.webp', 'Projet Studio Horizon', 1296, 836, 51484),
  ('/images/projet-nahma.webp', 'projet-nahma.webp', 'Projet Nahma Solutions', 1296, 836, 60374),
  ('/images/projet-pizza-teranga.webp', 'projet-pizza-teranga.webp', 'Projet Pizza Teranga', 1296, 836, 53438),
  ('/images/projet-waterleaf.webp', 'projet-waterleaf.webp', 'Projet Waterleaf', 1377, 786, 80516),
  ('/images/projet-waterleaf-2.webp', 'projet-waterleaf-2.webp', 'Projet Waterleaf, visuel', 1400, 788, 50340),
  ('/images/projet-teralite.webp', 'projet-teralite.webp', 'Projet Teralite', 1377, 786, 54186),
  ('/images/projet-clarvya.webp', 'projet-clarvya.webp', 'Projet Clarvya', 1377, 786, 75162),
  ('/images/projet-formation-90-jours.webp', 'projet-formation-90-jours.webp', 'Projet Formation 90 jours', 1377, 786, 55108),
  ('/images/projet-logofolio.webp', 'projet-logofolio.webp', 'Projet Logofolio', 1400, 634, 24702),
  ('/images/projet-logofolio-2.webp', 'projet-logofolio-2.webp', 'Projet Logofolio, visuel', 1400, 634, 23806),
  ('/images/seynabou.webp', 'seynabou.webp', 'Portrait de Seynabou Mbaye', 746, 1100, 57916);

-- Catégories
insert into public.categories (name, position) values
  ('Identité visuelle', 0),
  ('Packaging', 1),
  ('Social Media', 2),
  ('Logofolio', 3);

-- Projets (dans l'ordre d'affichage)
insert into public.projects (slug, title, client, type, agency_credit, month, year, year_end, context, work, cover_media_id, published, featured, position) values
  ('obsidian', 'Obsidian', '', 'À préciser', false, 5, 2026, null,
   'Label de musique électronique sombre, immersif et avant-gardiste.',
   'Création de l''identité visuelle et de ses déclinaisons.',
   (select id from public.media where path = '/images/projet-obsidian.webp'), true, false, 0),
  ('ocea', 'OCEA', '', 'À préciser', false, 11, 2025, null,
   'Marque de soins inspirée par la pureté de l''océan.',
   'Création de l''identité visuelle, du logo au packaging.',
   (select id from public.media where path = '/images/projet-ocea.webp'), true, false, 1),
  ('maison-afrik', 'Maison Afrik', '', 'À préciser', false, 12, 2025, null,
   'Marque de design d''intérieur inspirée par l''élégance africaine contemporaine.',
   'Création de l''identité visuelle complète.',
   (select id from public.media where path = '/images/projet-maison-afrik.webp'), true, false, 2),
  ('mourchid-tv', 'Mourchid TV', '', 'À préciser', false, 9, 2025, null,
   'Chaîne de télévision religieuse.',
   'Refresh du logo et création de l''identité visuelle.',
   (select id from public.media where path = '/images/projet-mourchid-tv.webp'), true, false, 3),
  ('luxa', 'Luxa', '', 'À préciser', false, 9, 2025, null,
   'Boutique de bijoux pour femmes.',
   'Création d''une identité raffinée, du logo au packaging, et visuel de campagne Instagram.',
   (select id from public.media where path = '/images/projet-luxa.webp'), true, false, 4),
  ('glow-spa', 'Glow Spa', '', 'À préciser', false, 12, 2025, null,
   'Institut dédié à la beauté, au bien-être et à la détente naturelle.',
   'Création d''une identité douce et chaleureuse.',
   (select id from public.media where path = '/images/projet-glow-spa.webp'), true, false, 5),
  ('studio-horizon', 'Studio Horizon', '', 'À préciser', false, 3, 2026, null,
   'Agence de mannequinat dédiée à la révélation de nouveaux talents.',
   'Création d''une identité sobre.',
   (select id from public.media where path = '/images/projet-studio-horizon.webp'), true, false, 6),
  ('nahma', 'Nahma Solutions', '', 'À préciser', false, 2, 2026, null,
   'Marque de soins de la peau aux solutions modernes.',
   'Création de l''identité visuelle, du logo au packaging.',
   (select id from public.media where path = '/images/projet-nahma.webp'), true, false, 7),
  ('pizza-teranga', 'Pizza Teranga', '', 'À préciser', false, 8, 2025, null,
   'Pizzeria qui marie l''authenticité de la pizza et l''esprit de la teranga sénégalaise.',
   'Création de l''identité visuelle et de ses déclinaisons, jusqu''aux emballages.',
   (select id from public.media where path = '/images/projet-pizza-teranga.webp'), true, false, 8),
  ('waterleaf', 'Waterleaf', '', 'À préciser', false, 4, 2026, null,
   'Entreprise sénégalaise de BTP fondée en 2017.',
   'Conception des visuels de lancement du groupe sur LinkedIn.',
   (select id from public.media where path = '/images/projet-waterleaf.webp'), true, false, 9),
  ('teralite', 'Teralite', '', 'À préciser', false, 4, 2026, null,
   'Entreprise sénégalaise spécialisée dans les solutions d''éclairage intelligent.',
   'Conception des visuels de lancement sur les réseaux.',
   (select id from public.media where path = '/images/projet-teralite.webp'), true, false, 10),
  ('clarvya', 'Clarvya', '', 'À préciser', false, 6, 2026, null,
   'Gamme cosmétique Clarvya.',
   'Conception des visuels de lancement de la gamme.',
   (select id from public.media where path = '/images/projet-clarvya.webp'), true, false, 11),
  ('formation-90-jours', 'Formation 90 jours', '', 'À préciser', false, 5, 2026, null,
   'Formation de 90 jours du Label des Créatifs.',
   'Conception des visuels de lancement de la formation.',
   (select id from public.media where path = '/images/projet-formation-90-jours.webp'), true, false, 12),
  ('logofolio', 'Logofolio', '', 'À préciser', false, null, 2025, 2026,
   'Une sélection de logos créés pour des marques de secteurs variés.',
   'Recherche, dessin et déclinaison de chaque logo.',
   (select id from public.media where path = '/images/projet-logofolio.webp'), true, false, 13);

-- Catégories des projets
insert into public.project_categories (project_id, category_id)
select p.id, c.id
from (values
  ('obsidian', 'Identité visuelle'),
  ('ocea', 'Identité visuelle'),
  ('ocea', 'Packaging'),
  ('maison-afrik', 'Identité visuelle'),
  ('mourchid-tv', 'Identité visuelle'),
  ('luxa', 'Identité visuelle'),
  ('luxa', 'Packaging'),
  ('glow-spa', 'Identité visuelle'),
  ('studio-horizon', 'Identité visuelle'),
  ('nahma', 'Identité visuelle'),
  ('nahma', 'Packaging'),
  ('pizza-teranga', 'Identité visuelle'),
  ('pizza-teranga', 'Packaging'),
  ('waterleaf', 'Social Media'),
  ('teralite', 'Social Media'),
  ('clarvya', 'Social Media'),
  ('formation-90-jours', 'Social Media'),
  ('logofolio', 'Logofolio')
) as v (slug, category)
join public.projects p on p.slug = v.slug
join public.categories c on c.name = v.category;

-- Galeries des projets
insert into public.project_images (project_id, media_id, position)
select p.id, m.id, v.position
from (values
  ('luxa', '/images/projet-luxa-2.webp', 0),
  ('waterleaf', '/images/projet-waterleaf-2.webp', 0),
  ('logofolio', '/images/projet-logofolio-2.webp', 0)
) as v (slug, path, position)
join public.projects p on p.slug = v.slug
join public.media m on m.path = v.path;

-- Textes du site
insert into public.site_content (key, value, verified) values
  ('home', '{
  "firstName": "Seynabou",
  "lastName": "Mbaye",
  "roleParts": [
    "Graphiste",
    "Brand Identity Designer"
  ],
  "tagline": "Votre marque n''a qu''un regard pour convaincre. Je fais en sorte qu''il compte.",
  "primaryButton": "Voir les projets",
  "secondaryButton": "Me contacter",
  "featuredTitle": "Projets phares",
  "servicesLabel": "Services",
  "services": [
    {
      "name": "Identité visuelle",
      "description": "Logo, couleurs, typographies et règles d''usage : tout ce qui rend une marque reconnaissable.",
      "icon": "pal"
    },
    {
      "name": "Logo",
      "description": "Un signe simple et fort, dessiné pour durer et fonctionner partout.",
      "icon": "vb"
    },
    {
      "name": "Packaging",
      "description": "Des emballages qui donnent envie de prendre votre produit en main.",
      "icon": "pkg"
    },
    {
      "name": "Social Media",
      "description": "Visuels de lancement et de campagne, cohérents avec votre identité.",
      "icon": "mob"
    }
  ]
}'::jsonb, false),
  ('process', '{
  "title": "Comment je travaille",
  "intro": "De la première discussion aux fichiers finaux, voici comment nous avançons ensemble.",
  "duration": "Délai annoncé dans le devis, selon le projet.",
  "steps": [
    {
      "icon": "msg",
      "title": "Rencontre",
      "text": "On se rencontre : vous me parlez de votre projet, de vos ambitions et des personnes que vous voulez toucher."
    },
    {
      "icon": "inv",
      "title": "Devis et lancement",
      "text": "Vous recevez une proposition claire : ce que je réalise, en combien de temps et à quel prix. Dès qu''elle est validée, le projet démarre."
    },
    {
      "icon": "sea",
      "title": "Recherche",
      "text": "Avant de dessiner, j''observe : votre marché, vos concurrents, ce qui vous rend unique. C''est de là que naît la direction créative."
    },
    {
      "icon": "pen",
      "title": "Création",
      "text": "Les idées prennent forme. Je vous présente mes premières propositions et je vous explique chaque choix."
    },
    {
      "icon": "adj",
      "title": "Ajustements",
      "text": "Vous donnez votre avis, j''affine jusqu''à un résultat qui vous ressemble."
    },
    {
      "icon": "pkg",
      "title": "Livraison",
      "text": "Vous repartez avec des fichiers prêts à l''emploi pour l''impression, le digital et les réseaux sociaux."
    }
  ]
}'::jsonb, false),
  ('faq', '{
  "title": "Questions fréquentes",
  "items": [
    {
      "question": "Combien coûte un projet ?",
      "answer": "Chaque projet est différent. Après notre rencontre, je vous envoie un devis détaillé, sans engagement."
    },
    {
      "question": "Combien de temps faut-il ?",
      "answer": "Quelques jours pour des visuels, plusieurs semaines pour une identité complète. Le délai exact figure dans le devis."
    },
    {
      "question": "Peut-on travailler à distance ?",
      "answer": "Oui. Je travaille avec des clients partout au Sénégal et à l''étranger, en visio et par email."
    },
    {
      "question": "Que dois-je préparer avant notre rencontre ?",
      "answer": "Quelques mots sur votre activité, votre public et des exemples de ce que vous aimez. Rien d''obligatoire : on peut aussi tout construire ensemble."
    },
    {
      "question": "Qu''est-ce que je reçois à la fin ?",
      "answer": "Les fichiers finaux, prêts pour l''impression, le digital et les réseaux sociaux."
    }
  ]
}'::jsonb, false),
  ('about', '{
  "title": "À propos",
  "paragraphs": [
    "Je donne aux marques une identité qui se remarque et qui se retient. Graphiste spécialisée en identité visuelle et basée à Dakar, j''accompagne entreprises, institutions et entrepreneurs, de la création du logo jusqu''à chacun de leurs supports.",
    "Mes projets couvrent des secteurs différents : la charte graphique de Drilleex, spécialiste du forage minier, les campagnes de WaterLeaf dans le BTP, les visuels de lancement de la marque de beauté Tradition, ou la communication d''Arzikin Haske, un fonds qui facilite l''accès à l''énergie solaire au Niger. J''ai aussi signé les supports du déjeuner des 50 CEO du secteur privé sénégalais, une rencontre où chaque détail devait refléter le prestige de l''événement. Du Sénégal au Canada, chaque marque a ses codes, et je les traduis en images.",
    "Ma conviction : une belle image ne suffit pas, une marque se construit avec une stratégie. Chaque création part de votre public et de vos objectifs, de l''identité de marque au packaging, jusqu''aux réseaux sociaux."
  ],
  "skillsLabel": "Compétences",
  "skills": [
    {
      "icon": "vb",
      "title": "Identité de marque",
      "tags": [
        "Logo",
        "Identité visuelle",
        "Charte graphique"
      ]
    },
    {
      "icon": "pkg",
      "title": "Supports",
      "tags": [
        "Packaging",
        "Mise en page",
        "Design événementiel"
      ]
    },
    {
      "icon": "mob",
      "title": "Communication",
      "tags": [
        "Stratégie de communication",
        "Social media",
        "Visuels de campagne"
      ]
    }
  ],
  "toolsLabel": "Outils",
  "tools": [
    {
      "abbr": "Ai",
      "name": "Illustrator",
      "use": "Logos, identités et dessin vectoriel"
    },
    {
      "abbr": "Ae",
      "name": "After Effects",
      "use": "Logos animés et motion design"
    },
    {
      "abbr": "Ps",
      "name": "Photoshop",
      "use": "Mockups et retouche photo"
    },
    {
      "abbr": "Id",
      "name": "InDesign",
      "use": "Chartes graphiques et mise en page"
    }
  ]
}'::jsonb, false);

-- Photos de l'accueil et de la page À propos (la même image, avec deux textes alternatifs)
insert into public.site_content (key, value)
select 'photos', jsonb_build_object(
  'home', jsonb_build_object('mediaId', m.id, 'alt', 'Portrait de Seynabou Mbaye'),
  'about', jsonb_build_object('mediaId', m.id, 'alt', 'Seynabou Mbaye')
)
from public.media m where m.path = '/images/seynabou.webp';

-- Réglages (coordonnées d'exemple, à remplacer dans le dashboard)
insert into public.settings (id, email, instagram_handle, instagram_url, behance_handle, behance_url, linkedin_handle, linkedin_url, whatsapp,
  notify_enabled, notify_email, confirm_enabled, confirm_text, accent_color, seo_title, seo_description)
values (true, 'contact@seynaboumbaye.com', '@seynaboumbaye', '', 'behance.net/seynaboumbaye', '', 'Seynabou Mbaye', '', '+221 00 000 00 00',
  true, 'mbayezeyna04@gmail.com', true,
  'Bonjour {prénom},

Merci pour votre message, je l''ai bien reçu. Je reviens vers vous sous 48 heures pour en parler.

À très vite,
Seynabou Mbaye
Graphiste | Brand Identity Designer',
  '#00638E',
  'Seynabou Mbaye, Graphiste | Brand Identity Designer',
  'Seynabou Mbaye, graphiste à Dakar : identités visuelles, logos, packaging et social media. Découvrez mes projets et parlons du vôtre.');
