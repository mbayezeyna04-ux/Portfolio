import type { AdminIconName } from './AdminIcon';

/* Menu du dashboard, dans l'ordre de la maquette. */
export const SECTIONS: { slug: string; href: string; label: string; icon: AdminIconName; v2?: boolean }[] = [
  { slug: '', href: '/admin', label: 'Tableau de bord', icon: 'home' },
  { slug: 'projets', href: '/admin/projets', label: 'Projets', icon: 'grid' },
  { slug: 'medias', href: '/admin/medias', label: 'Médiathèque', icon: 'img' },
  { slug: 'contenu', href: '/admin/contenu', label: 'Contenu du site', icon: 'layout' },
  { slug: 'messages', href: '/admin/messages', label: 'Messages', icon: 'mail' },
  { slug: 'agenda', href: '/admin/agenda', label: 'Agenda', icon: 'cal' },
  { slug: 'stats', href: '/admin/stats', label: 'Statistiques', icon: 'chart', v2: true },
  { slug: 'parametres', href: '/admin/parametres', label: 'Paramètres', icon: 'cog' },
];
