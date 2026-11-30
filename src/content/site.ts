/*
 * Contenu du site public.
 *
 * Toutes les pages lisent leurs données à travers les fonctions `get...()`
 * en bas de ce fichier. À l'étape 3, il suffira de remplacer le corps de
 * ces fonctions par des lectures Supabase : les pages ne changeront pas.
 *
 * Les clés suivent les tables prévues (projects, categories, media,
 * site_content, settings) pour faciliter la reprise des données.
 */

/* ---------- Types ---------- */

export type IconName =
  | 'plus' | 'pal' | 'vb' | 'mob' | 'mail' | 'wa' | 'aur' | 'ig' | 'be' | 'li'
  | 'msg' | 'inv' | 'sea' | 'pen' | 'adj' | 'pkg' | 'menu' | 'x';

export type Media = {
  path: string;
  alt: string;
  width: number;
  height: number;
};

export type GalleryImage = Media & {
  /** Image étroite (format portrait) affichée centrée et réduite. */
  narrow?: boolean;
};

export type ProjectType = 'Client réel' | 'Projet personnel' | "Projet d'école" | 'Concept' | 'À préciser';

export type Project = {
  slug: string;
  title: string;
  categories: string[];
  /** Date affichée telle quelle, par exemple « Mai 2026 ». */
  date: string;
  type: ProjectType;
  client: string;
  /** Affiche « Réalisé au sein du Label des Créatifs ». */
  agencyCredit: boolean;
  context: string;
  work: string;
  cover: Media;
  /** Images affichées sous les textes, dans l'ordre. */
  gallery: GalleryImage[];
  published: boolean;
  featured: boolean;
};

export type Category = { name: string; position: number };

export type Service = { name: string; description: string; icon: IconName };
export type ProcessStep = { title: string; text: string; icon: IconName };
export type FaqItem = { question: string; answer: string };
export type Skill = { title: string; icon: IconName; tags: string[] };
export type Tool = { abbr: string; name: string; use: string };
export type Social = { name: string; handle: string; url: string; icon: 'ig' | 'be' | 'li' };
export type LegalSection = { title: string; paragraphs: string[] };

export type HomeContent = {
  firstName: string;
  lastName: string;
  roleParts: [string, string];
  tagline: string;
  primaryButton: string;
  secondaryButton: string;
  featuredTitle: string;
  servicesLabel: string;
  services: Service[];
};

export type ProcessContent = {
  title: string;
  intro: string;
  duration: string;
  steps: ProcessStep[];
  verified: boolean;
};

export type FaqContent = { title: string; items: FaqItem[]; verified: boolean };

export type AboutContent = {
  title: string;
  paragraphs: string[];
  skillsLabel: string;
  skills: Skill[];
  toolsLabel: string;
  tools: Tool[];
};

export type PhotosContent = { home: Media; about: Media };

export type Settings = {
  email: string;
  socials: Social[];
  whatsapp: string;
  seoTitle: string;
  seoDescription: string;
};

/* ---------- Images ---------- */

const project = (key: string, title: string, width: number, height: number, alt = `Projet ${title}`): Media => ({
  path: `/images/projet-${key}.webp`,
  alt,
  width,
  height,
});

const PORTRAIT = { path: '/images/seynabou.webp', width: 746, height: 1100 };

/* ---------- Projets ---------- */

const CATEGORIES: Category[] = [
  { name: 'Identité visuelle', position: 0 },
  { name: 'Packaging', position: 1 },
  { name: 'Social Media', position: 2 },
  { name: 'Logofolio', position: 3 },
];

const PROJECTS: Project[] = [
  {
    slug: 'obsidian', title: 'Obsidian', categories: ['Identité visuelle'], date: 'Mai 2026',
    type: 'À préciser', client: '', agencyCredit: false,
    context: 'Label de musique électronique sombre, immersif et avant-gardiste.',
    work: "Création de l'identité visuelle et de ses déclinaisons.",
    cover: project('obsidian', 'Obsidian', 1296, 836), gallery: [], published: true, featured: false,
  },
  {
    slug: 'ocea', title: 'OCEA', categories: ['Identité visuelle', 'Packaging'], date: 'Novembre 2025',
    type: 'À préciser', client: '', agencyCredit: false,
    context: "Marque de soins inspirée par la pureté de l'océan.",
    work: "Création de l'identité visuelle, du logo au packaging.",
    cover: project('ocea', 'OCEA', 1296, 836), gallery: [], published: true, featured: false,
  },
  {
    slug: 'maison-afrik', title: 'Maison Afrik', categories: ['Identité visuelle'], date: 'Décembre 2025',
    type: 'À préciser', client: '', agencyCredit: false,
    context: "Marque de design d'intérieur inspirée par l'élégance africaine contemporaine.",
    work: "Création de l'identité visuelle complète.",
    cover: project('maison-afrik', 'Maison Afrik', 1296, 836), gallery: [], published: true, featured: false,
  },
  {
    slug: 'mourchid-tv', title: 'Mourchid TV', categories: ['Identité visuelle'], date: 'Septembre 2025',
    type: 'À préciser', client: '', agencyCredit: false,
    context: 'Chaîne de télévision religieuse.',
    work: "Refresh du logo et création de l'identité visuelle.",
    cover: project('mourchid-tv', 'Mourchid TV', 1296, 836), gallery: [], published: true, featured: false,
  },
  {
    slug: 'luxa', title: 'Luxa', categories: ['Identité visuelle', 'Packaging'], date: 'Septembre 2025',
    type: 'À préciser', client: '', agencyCredit: false,
    context: 'Boutique de bijoux pour femmes.',
    work: "Création d'une identité raffinée, du logo au packaging, et visuel de campagne Instagram.",
    cover: project('luxa', 'Luxa', 1296, 836),
    gallery: [{ ...project('luxa-2', 'Luxa', 612, 800, 'Projet Luxa, visuel'), narrow: true }],
    published: true, featured: false,
  },
  {
    slug: 'glow-spa', title: 'Glow Spa', categories: ['Identité visuelle'], date: 'Décembre 2025',
    type: 'À préciser', client: '', agencyCredit: false,
    context: 'Institut dédié à la beauté, au bien-être et à la détente naturelle.',
    work: "Création d'une identité douce et chaleureuse.",
    cover: project('glow-spa', 'Glow Spa', 1296, 836), gallery: [], published: true, featured: false,
  },
  {
    slug: 'studio-horizon', title: 'Studio Horizon', categories: ['Identité visuelle'], date: 'Mars 2026',
    type: 'À préciser', client: '', agencyCredit: false,
    context: 'Agence de mannequinat dédiée à la révélation de nouveaux talents.',
    work: "Création d'une identité sobre.",
    cover: project('studio-horizon', 'Studio Horizon', 1296, 836), gallery: [], published: true, featured: false,
  },
  {
    slug: 'nahma', title: 'Nahma Solutions', categories: ['Identité visuelle', 'Packaging'], date: 'Février 2026',
    type: 'À préciser', client: '', agencyCredit: false,
    context: 'Marque de soins de la peau aux solutions modernes.',
    work: "Création de l'identité visuelle, du logo au packaging.",
    cover: project('nahma', 'Nahma Solutions', 1296, 836), gallery: [], published: true, featured: false,
  },
  {
    slug: 'pizza-teranga', title: 'Pizza Teranga', categories: ['Identité visuelle', 'Packaging'], date: 'Août 2025',
    type: 'À préciser', client: '', agencyCredit: false,
    context: "Pizzeria qui marie l'authenticité de la pizza et l'esprit de la teranga sénégalaise.",
    work: "Création de l'identité visuelle et de ses déclinaisons, jusqu'aux emballages.",
    cover: project('pizza-teranga', 'Pizza Teranga', 1296, 836), gallery: [], published: true, featured: false,
  },
  {
    slug: 'waterleaf', title: 'Waterleaf', categories: ['Social Media'], date: 'Avril 2026',
    type: 'À préciser', client: '', agencyCredit: false,
    context: 'Entreprise sénégalaise de BTP fondée en 2017.',
    work: 'Conception des visuels de lancement du groupe sur LinkedIn.',
    cover: project('waterleaf', 'Waterleaf', 1377, 786),
    gallery: [project('waterleaf-2', 'Waterleaf', 1400, 788, 'Projet Waterleaf, visuel')],
    published: true, featured: false,
  },
  {
    slug: 'teralite', title: 'Teralite', categories: ['Social Media'], date: 'Avril 2026',
    type: 'À préciser', client: '', agencyCredit: false,
    context: "Entreprise sénégalaise spécialisée dans les solutions d'éclairage intelligent.",
    work: 'Conception des visuels de lancement sur les réseaux.',
    cover: project('teralite', 'Teralite', 1377, 786), gallery: [], published: true, featured: false,
  },
  {
    slug: 'clarvya', title: 'Clarvya', categories: ['Social Media'], date: 'Juin 2026',
    type: 'À préciser', client: '', agencyCredit: false,
    context: 'Gamme cosmétique Clarvya.',
    work: 'Conception des visuels de lancement de la gamme.',
    cover: project('clarvya', 'Clarvya', 1377, 786), gallery: [], published: true, featured: false,
  },
  {
    slug: 'formation-90-jours', title: 'Formation 90 jours', categories: ['Social Media'], date: 'Mai 2026',
    type: 'À préciser', client: '', agencyCredit: false,
    context: 'Formation de 90 jours du Label des Créatifs.',
    work: 'Conception des visuels de lancement de la formation.',
    cover: project('formation-90-jours', 'Formation 90 jours', 1377, 786), gallery: [], published: true, featured: false,
  },
  {
    slug: 'logofolio', title: 'Logofolio', categories: ['Logofolio'], date: '2025 · 2026',
    type: 'À préciser', client: '', agencyCredit: false,
    context: 'Une sélection de logos créés pour des marques de secteurs variés.',
    work: 'Recherche, dessin et déclinaison de chaque logo.',
    cover: project('logofolio', 'Logofolio', 1400, 634),
    gallery: [project('logofolio-2', 'Logofolio', 1400, 634, 'Projet Logofolio, visuel')],
    published: true, featured: false,
  },
];

/* ---------- Contenu des pages (futur site_content) ---------- */

const HOME: HomeContent = {
  firstName: 'Seynabou',
  lastName: 'Mbaye',
  roleParts: ['Graphiste', 'Brand Identity Designer'],
  tagline: "Votre marque n'a qu'un regard pour convaincre. Je fais en sorte qu'il compte.",
  primaryButton: 'Voir les projets',
  secondaryButton: 'Me contacter',
  featuredTitle: 'Projets phares',
  servicesLabel: 'Services',
  services: [
    { name: 'Identité visuelle', description: "Logo, couleurs, typographies et règles d'usage : tout ce qui rend une marque reconnaissable.", icon: 'pal' },
    { name: 'Logo', description: 'Un signe simple et fort, dessiné pour durer et fonctionner partout.', icon: 'vb' },
    { name: 'Packaging', description: 'Des emballages qui donnent envie de prendre votre produit en main.', icon: 'pkg' },
    { name: 'Social Media', description: 'Visuels de lancement et de campagne, cohérents avec votre identité.', icon: 'mob' },
  ],
};

const PROCESS: ProcessContent = {
  title: 'Comment je travaille',
  intro: 'De la première discussion aux fichiers finaux, voici comment nous avançons ensemble.',
  duration: 'Délai annoncé dans le devis, selon le projet.',
  verified: false,
  steps: [
    { icon: 'msg', title: 'Rencontre', text: 'On se rencontre : vous me parlez de votre projet, de vos ambitions et des personnes que vous voulez toucher.' },
    { icon: 'inv', title: 'Devis et lancement', text: "Vous recevez une proposition claire : ce que je réalise, en combien de temps et à quel prix. Dès qu'elle est validée, le projet démarre." },
    { icon: 'sea', title: 'Recherche', text: "Avant de dessiner, j'observe : votre marché, vos concurrents, ce qui vous rend unique. C'est de là que naît la direction créative." },
    { icon: 'pen', title: 'Création', text: 'Les idées prennent forme. Je vous présente mes premières propositions et je vous explique chaque choix.' },
    { icon: 'adj', title: 'Ajustements', text: "Vous donnez votre avis, j'affine jusqu'à un résultat qui vous ressemble." },
    { icon: 'pkg', title: 'Livraison', text: "Vous repartez avec des fichiers prêts à l'emploi pour l'impression, le digital et les réseaux sociaux." },
  ],
};

const FAQ: FaqContent = {
  title: 'Questions fréquentes',
  verified: false,
  items: [
    { question: 'Combien coûte un projet ?', answer: 'Chaque projet est différent. Après notre rencontre, je vous envoie un devis détaillé, sans engagement.' },
    { question: 'Combien de temps faut-il ?', answer: 'Quelques jours pour des visuels, plusieurs semaines pour une identité complète. Le délai exact figure dans le devis.' },
    { question: 'Peut-on travailler à distance ?', answer: "Oui. Je travaille avec des clients partout au Sénégal et à l'étranger, en visio et par email." },
    { question: 'Que dois-je préparer avant notre rencontre ?', answer: "Quelques mots sur votre activité, votre public et des exemples de ce que vous aimez. Rien d'obligatoire : on peut aussi tout construire ensemble." },
    { question: "Qu'est-ce que je reçois à la fin ?", answer: "Les fichiers finaux, prêts pour l'impression, le digital et les réseaux sociaux." },
  ],
};

const ABOUT: AboutContent = {
  title: 'À propos',
  paragraphs: [
    "Je donne aux marques une identité qui se remarque et qui se retient. Graphiste spécialisée en identité visuelle et basée à Dakar, j'accompagne entreprises, institutions et entrepreneurs, de la création du logo jusqu'à chacun de leurs supports.",
    "Mes projets couvrent des secteurs différents : la charte graphique de Drilleex, spécialiste du forage minier, les campagnes de WaterLeaf dans le BTP, les visuels de lancement de la marque de beauté Tradition, ou la communication d'Arzikin Haske, un fonds qui facilite l'accès à l'énergie solaire au Niger. J'ai aussi signé les supports du déjeuner des 50 CEO du secteur privé sénégalais, une rencontre où chaque détail devait refléter le prestige de l'événement. Du Sénégal au Canada, chaque marque a ses codes, et je les traduis en images.",
    'Ma conviction : une belle image ne suffit pas, une marque se construit avec une stratégie. Chaque création part de votre public et de vos objectifs, de l\'identité de marque au packaging, jusqu\'aux réseaux sociaux.',
  ],
  skillsLabel: 'Compétences',
  skills: [
    { icon: 'vb', title: 'Identité de marque', tags: ['Logo', 'Identité visuelle', 'Charte graphique'] },
    { icon: 'pkg', title: 'Supports', tags: ['Packaging', 'Mise en page', 'Design événementiel'] },
    { icon: 'mob', title: 'Communication', tags: ['Stratégie de communication', 'Social media', 'Visuels de campagne'] },
  ],
  toolsLabel: 'Outils',
  tools: [
    { abbr: 'Ai', name: 'Illustrator', use: 'Logos, identités et dessin vectoriel' },
    { abbr: 'Ae', name: 'After Effects', use: 'Logos animés et motion design' },
    { abbr: 'Ps', name: 'Photoshop', use: 'Mockups et retouche photo' },
    { abbr: 'Id', name: 'InDesign', use: 'Chartes graphiques et mise en page' },
  ],
};

const PHOTOS: PhotosContent = {
  home: { ...PORTRAIT, alt: 'Portrait de Seynabou Mbaye' },
  about: { ...PORTRAIT, alt: 'Seynabou Mbaye' },
};

/* ---------- Réglages (futur settings) ---------- */

const SETTINGS: Settings = {
  email: 'contact@seynaboumbaye.com',
  // Adresses à compléter : tant qu'elles sont vides, les liens mènent à la page Contact, comme dans la maquette.
  socials: [
    { name: 'Instagram', handle: '@seynaboumbaye', url: '', icon: 'ig' },
    { name: 'Behance', handle: 'behance.net/seynaboumbaye', url: '', icon: 'be' },
    { name: 'LinkedIn', handle: 'Seynabou Mbaye', url: '', icon: 'li' },
  ],
  whatsapp: '+221 00 000 00 00',
  seoTitle: 'Seynabou Mbaye, Graphiste | Brand Identity Designer',
  seoDescription:
    'Seynabou Mbaye, graphiste à Dakar : identités visuelles, logos, packaging et social media. Découvrez mes projets et parlons du vôtre.',
};

/* ---------- Textes fixes des pages (restent dans le code) ---------- */

export const PAGES = {
  cta: {
    titleLines: ['Faisons parler', 'votre marque'],
    text: 'Une idée, un lancement, une marque à repenser ? Parlons-en ensemble.',
    button: 'Démarrer un projet',
  },
  realisations: {
    title: 'Réalisations',
    intro: 'Identités visuelles, logos, packaging et social media : une sélection de mes projets.',
    all: 'Tout',
  },
  project: {
    back: 'Toutes les réalisations',
    category: 'Catégorie',
    date: 'Date',
    madeBy: 'Réalisé par',
    madeByName: 'Seynabou Mbaye',
    agency: 'Réalisé au sein du Label des Créatifs',
    context: 'Le contexte',
    work: "Ce que j'ai fait",
    next: 'Projet suivant',
  },
  contact: {
    titleLines: ['Travaillons', 'ensemble'],
    intro: 'Une marque à créer, un logo à repenser, une campagne à lancer ? Décrivez-moi votre projet, je vous réponds rapidement.',
    projectTypes: ['Identité visuelle', 'Logo', 'Packaging', 'Social Media', 'Autre'],
    whatsappLabel: 'Vous préférez WhatsApp ?',
    exampleNote: "Coordonnées d'exemple, à remplacer par les tiennes.",
    successTitle: 'Message prêt à partir',
    successText:
      'Aperçu : sur le vrai site, ce message arriverait directement dans le dashboard de Seynabou, avec une alerte par email.',
  },
  legal: {
    title: 'Mentions légales',
    note: "Texte d'exemple, à faire vérifier avant la mise en ligne.",
    sections: [
      { title: 'Éditrice du site', paragraphs: ['Seynabou Mbaye, graphiste indépendante, Dakar, Sénégal. Contact : contact@seynaboumbaye.com.'] },
      { title: 'Hébergement', paragraphs: ['Le site est hébergé par Netlify, Inc., 512 2nd Street, Suite 200, San Francisco, CA 94107, États-Unis.'] },
      {
        title: 'Données personnelles',
        paragraphs: [
          'Le formulaire de contact recueille votre nom, votre email, votre téléphone (facultatif), le type de projet et votre message. Ces informations servent uniquement à répondre à votre demande et à vous envoyer un email de confirmation. Elles ne sont ni vendues, ni partagées avec des tiers, ni utilisées pour de la prospection.',
          'Elles sont conservées le temps nécessaire au traitement de votre demande, puis supprimées. Conformément à la loi sénégalaise n° 2008-12 sur la protection des données à caractère personnel, vous pouvez demander à les consulter, les corriger ou les supprimer en écrivant à contact@seynaboumbaye.com.',
        ],
      },
      { title: 'Cookies', paragraphs: ["Le site n'utilise aucun cookie publicitaire ni de suivi. Seul votre choix de mode clair ou sombre est mémorisé dans votre navigateur."] },
      { title: 'Propriété intellectuelle', paragraphs: ['Les visuels présentés sont la propriété de Seynabou Mbaye ou de ses clients. Toute reproduction sans autorisation est interdite.'] },
    ] as LegalSection[],
  },
  footer: {
    copyright: '© 2026 Seynabou Mbaye, Graphiste, Brand Identity Designer',
    legalLink: 'Mentions légales',
  },
  nav: [
    { href: '/', label: 'Accueil' },
    { href: '/realisations', label: 'Réalisations' },
    { href: '/a-propos', label: 'À propos' },
  ],
  startProject: 'Démarrer un projet',
};

/* ---------- Lectures (à remplacer par Supabase à l'étape 3) ---------- */

/** Projets publiés, dans l'ordre d'affichage. */
export async function getProjects(): Promise<Project[]> {
  return PROJECTS.filter((p) => p.published);
}

export async function getProject(slug: string): Promise<Project | null> {
  return PROJECTS.find((p) => p.published && p.slug === slug) ?? null;
}

/** Projets du bandeau « Projets phares ». Sans projet mis en avant, tous les projets défilent (comme la maquette). */
export async function getFeaturedProjects(): Promise<Project[]> {
  const all = await getProjects();
  const featured = all.filter((p) => p.featured);
  return featured.length ? featured : all;
}

/** Catégories qui ont au moins un projet publié, dans l'ordre. */
export async function getVisibleCategories(): Promise<string[]> {
  const projects = await getProjects();
  return [...CATEGORIES]
    .sort((a, b) => a.position - b.position)
    .map((c) => c.name)
    .filter((name) => projects.some((p) => p.categories.includes(name)));
}

export async function getHome(): Promise<HomeContent> {
  return HOME;
}
export async function getProcess(): Promise<ProcessContent> {
  return PROCESS;
}
export async function getFaq(): Promise<FaqContent> {
  return FAQ;
}
export async function getAbout(): Promise<AboutContent> {
  return ABOUT;
}
export async function getPhotos(): Promise<PhotosContent> {
  return PHOTOS;
}
export async function getSettings(): Promise<Settings> {
  return SETTINGS;
}
