-- =====================================================================
-- Mentions légales modifiables depuis le dashboard.
-- Ajoute la clé « legal » aux textes du site, remplie avec le texte actuel
-- (repris à l'identique de src/content/site.ts), non vérifié.
-- =====================================================================

alter table public.site_content drop constraint site_content_key_check;
alter table public.site_content
  add constraint site_content_key_check check (key in ('home', 'process', 'faq', 'about', 'photos', 'legal'));

insert into public.site_content (key, value, verified)
values ('legal', '{
  "title": "Mentions légales",
  "sections": [
    {
      "title": "Éditrice du site",
      "paragraphs": [
        "Seynabou Mbaye, graphiste indépendante, Dakar, Sénégal. Contact : contact@seynaboumbaye.com."
      ]
    },
    {
      "title": "Hébergement",
      "paragraphs": [
        "Le site est hébergé par Netlify, Inc., 512 2nd Street, Suite 200, San Francisco, CA 94107, États-Unis."
      ]
    },
    {
      "title": "Données personnelles",
      "paragraphs": [
        "Le formulaire de contact recueille votre nom, votre email, votre téléphone (facultatif), le type de projet et votre message. Ces informations servent uniquement à répondre à votre demande et à vous envoyer un email de confirmation. Elles ne sont ni vendues, ni partagées avec des tiers, ni utilisées pour de la prospection.",
        "Elles sont conservées le temps nécessaire au traitement de votre demande, puis supprimées. Conformément à la loi sénégalaise n° 2008-12 sur la protection des données à caractère personnel, vous pouvez demander à les consulter, les corriger ou les supprimer en écrivant à contact@seynaboumbaye.com."
      ]
    },
    {
      "title": "Cookies",
      "paragraphs": [
        "Le site n''utilise aucun cookie publicitaire ni de suivi. Seul votre choix de mode clair ou sombre est mémorisé dans votre navigateur."
      ]
    },
    {
      "title": "Propriété intellectuelle",
      "paragraphs": [
        "Les visuels présentés sont la propriété de Seynabou Mbaye ou de ses clients. Toute reproduction sans autorisation est interdite."
      ]
    }
  ]
}'::jsonb, false)
on conflict (key) do nothing;
