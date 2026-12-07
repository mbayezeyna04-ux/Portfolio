-- =====================================================================
-- Vraies coordonnées de Seynabou à la place des coordonnées d'exemple.
-- Chaque valeur n'est remplacée que si elle est encore celle d'exemple
-- (ou vide) : une modification déjà faite dans le dashboard est conservée.
-- =====================================================================

update public.settings set
  email = case when email in ('', 'contact@seynaboumbaye.com') then 'mbayezeyna04@gmail.com' else email end,
  whatsapp = case when whatsapp in ('', '+221 00 000 00 00') then '+221 77 792 84 72' else whatsapp end,
  instagram_handle = case when instagram_handle in ('', '@seynaboumbaye') then '@zeynaaaa_mb' else instagram_handle end,
  instagram_url = case when instagram_url = '' then 'https://www.instagram.com/zeynaaaa_mb/' else instagram_url end,
  behance_url = case when behance_url = '' then 'https://www.behance.net/seynaboumbaye' else behance_url end,
  linkedin_url = case when linkedin_url = '' then 'https://www.linkedin.com/in/seynabou-mbaye-4716a3297/' else linkedin_url end
where id;

-- Mentions légales : l'adresse email d'exemple est remplacée partout dans le texte.
update public.site_content
set value = replace(value::text, 'contact@seynaboumbaye.com', 'mbayezeyna04@gmail.com')::jsonb
where key = 'legal' and value::text like '%contact@seynaboumbaye.com%';
