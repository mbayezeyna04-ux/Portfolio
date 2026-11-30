import 'server-only';
import { revalidatePath } from 'next/cache';

/**
 * Remet à jour tout le site public après un enregistrement dans le dashboard :
 * toutes les pages (accueil, réalisations, pages projet, à propos, contact),
 * leurs métadonnées et le sitemap. À appeler depuis chaque Server Action
 * du dashboard, après une écriture réussie (voir revalidateSiteAction).
 */
export function revalidateSite() {
  revalidatePath('/', 'layout');
  revalidatePath('/sitemap.xml');
}
