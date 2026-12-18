import { esc } from './email';

/*
 * Email de confirmation envoyé au client après le formulaire « Démarrer un projet ».
 * Sombre, dans l'univers du site : grand titre, carte récapitulative, bouton bleu en pilule.
 * Tableaux et styles en ligne : compatible Gmail, Apple Mail, Outlook, et lisible sur téléphone.
 */

type Opts = {
  firstName: string;
  intro: string; // texte des Paramètres, {prénom} déjà remplacé
  name: string;
  email: string;
  phone?: string;
  projectType: string;
  message: string;
  accent: string;
  siteUrl: string;
  links?: { label: string; url: string }[];
};

const FONT = "Urbanist,'Helvetica Neue',Helvetica,Arial,sans-serif";
const nl2br = (s: string) => esc(s).replace(/\r?\n/g, '<br>');

/* Le gabarit dit déjà bonjour (titre) et signe : on retire la salutation et la signature du texte, s'il y en a. */
function cleanIntro(text: string): string {
  const lines = text.trim().split(/\r?\n/);
  while (lines.length && /seynabou|graphiste|brand identity|^\s*$/i.test(lines[lines.length - 1])) lines.pop();
  while (lines.length && (/^\s*$/.test(lines[0]) || /^(bonjour|bonsoir|salut)\b/i.test(lines[0]))) lines.shift();
  return lines.join('\n').trim();
}

const label = (t: string) => `<div style="font-family:${FONT};font-size:12px;color:#8a8a8a;">${esc(t)}</div>`;
const value = (t: string) =>
  `<div style="margin-top:4px;font-family:${FONT};font-size:15px;line-height:1.5;color:#ffffff;word-break:break-word;">${esc(t)}</div>`;

export function clientConfirmationEmail(o: Opts): { html: string; text: string; subject: string } {
  const acc = /^#[0-9A-Fa-f]{6}$/.test(o.accent) ? o.accent : '#00638E';
  const first = o.firstName.trim();
  const intro = cleanIntro(o.intro);

  const paras = intro
    .split(/\n\s*\n/)
    .map((p) => `<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:1.7;color:#d6d6d6;">${nl2br(p.trim())}</p>`)
    .join('');

  const links = (o.links ?? []).filter((l) => /^https?:\/\//.test(l.url));
  const linksHtml = links
    .map((l) => `<a href="${esc(l.url)}" style="color:#BFD8E3;text-decoration:none;">${esc(l.label)}</a>`)
    .join('<span style="color:#4a4a4a;">&nbsp;&nbsp;·&nbsp;&nbsp;</span>');

  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>Votre demande a bien été reçue</title>
<style>@media (max-width:480px){.big{font-size:52px!important}.hm{display:none!important}.card{padding:24px 20px!important}.col{display:block!important;width:100%!important;padding:0 0 16px!important}}</style></head>
<body style="margin:0;padding:0;background:#000000;" bgcolor="#000000">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">Votre demande a bien été reçue. Voici ce que j'ai noté.</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#000000" style="background:#000000;"><tr><td align="center" style="padding:32px 18px 44px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">

<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td style="font-family:${FONT};font-size:15px;font-weight:700;color:#ffffff;">Seynabou Mbaye</td>
<td class="hm" align="right" style="font-family:${FONT};font-size:13px;color:#8a8a8a;">Graphiste | Brand Identity Designer</td>
</tr></table></td></tr>

<tr><td style="padding:72px 0 0;">
<h1 class="big" style="margin:0;font-family:${FONT};font-size:68px;line-height:0.95;font-weight:800;letter-spacing:-0.045em;color:#ffffff;">Merci${first ? `, ${esc(first)}` : ''}.</h1>
<p style="margin:16px 0 0;font-family:${FONT};font-size:20px;line-height:1.35;font-weight:500;color:#BFD8E3;">Votre demande a bien été reçue.</p>
</td></tr>

<tr><td style="padding:40px 0 0;">${paras}
<p style="margin:8px 0 0;font-family:${FONT};font-size:16px;font-weight:700;color:#ffffff;">Seynabou</p>
</td></tr>

<tr><td style="padding:48px 0 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#111111" style="background:#111111;border:1px solid #232323;border-radius:20px;"><tr><td class="card" style="padding:30px 30px 26px;">
<p style="margin:0 0 10px;font-family:${FONT};font-size:14px;color:#8a8a8a;">Ce que j'ai bien noté</p>
<p style="margin:0 0 20px;font-family:${FONT};font-size:28px;line-height:1.1;font-weight:700;letter-spacing:-0.02em;color:#ffffff;">${esc(o.projectType)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td width="3" bgcolor="${acc}" style="background:${acc};border-radius:3px;"></td>
<td style="padding:2px 0 2px 18px;font-family:${FONT};font-size:16px;line-height:1.7;color:#ffffff;">${nl2br(o.message)}</td>
</tr></table>
<div style="height:1px;background:#232323;margin:26px 0 20px;"></div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td class="col" width="50%" valign="top" style="padding:0 12px 16px 0;">${label('Nom')}${value(o.name)}</td>
<td class="col" width="50%" valign="top" style="padding:0 0 16px 12px;">${label('Email')}${value(o.email)}</td>
</tr>${o.phone ? `<tr><td class="col" colspan="2" valign="top" style="padding:0 0 4px;">${label('Téléphone')}${value(o.phone)}</td></tr>` : ''}</table>
</td></tr></table>
<p style="margin:16px 0 0;font-family:${FONT};font-size:14px;line-height:1.6;color:#8a8a8a;">Un détail à corriger ou à ajouter ? Répondez simplement à cet email.</p>
</td></tr>

<tr><td style="padding:36px 0 0;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="${acc}" style="border-radius:999px;background:${acc};">
<a href="${esc(o.siteUrl)}/realisations" style="display:inline-block;padding:15px 28px;font-family:${FONT};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">Voir mes réalisations</a>
</td></tr></table>
</td></tr>

<tr><td style="padding:56px 0 0;">
<div style="height:1px;background:#232323;"></div>
<p style="margin:22px 0 0;font-family:${FONT};font-size:15px;font-weight:700;color:#ffffff;">Seynabou Mbaye</p>
<p style="margin:2px 0 0;font-family:${FONT};font-size:13px;color:#8a8a8a;">Graphiste | Brand Identity Designer, Dakar</p>
${linksHtml ? `<p style="margin:14px 0 0;font-family:${FONT};font-size:13px;">${linksHtml}</p>` : ''}
</td></tr>

</table></td></tr></table></body></html>`;

  const text =
    `Merci${first ? `, ${first}` : ''}.\nVotre demande a bien été reçue.\n\n${intro}\n\nSeynabou\n\n` +
    `Ce que j'ai bien noté\n${o.projectType}\n${o.message}\n\nNom : ${o.name}\nEmail : ${o.email}${o.phone ? `\nTéléphone : ${o.phone}` : ''}\n\n` +
    `Un détail à corriger ou à ajouter ? Répondez simplement à cet email.\n\nVoir mes réalisations : ${o.siteUrl}/realisations\n\n` +
    `Seynabou Mbaye\nGraphiste | Brand Identity Designer, Dakar` +
    (links.length ? `\n${links.map((l) => `${l.label} : ${l.url}`).join('\n')}` : '');

  return { html, text, subject: 'Votre demande a bien été reçue' };
}
