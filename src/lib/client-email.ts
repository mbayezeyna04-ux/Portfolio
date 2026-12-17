import { esc } from './email';

/*
 * Email de confirmation envoyé au client après le formulaire « Démarrer un projet ».
 * Tableaux et styles en ligne : compatible Gmail, Apple Mail, Outlook, et lisible sur téléphone.
 */

type Opts = {
  variant?: 'sombre' | 'clair';
  firstName: string;
  intro: string; // texte des Paramètres, {prénom} déjà remplacé
  rows: [string, string][];
  accent: string;
  siteUrl: string;
  whatsappUrl?: string;
};

const FONT = "Urbanist,'Helvetica Neue',Helvetica,Arial,sans-serif";
const nl2br = (s: string) => esc(s).replace(/\r?\n/g, '<br>');

/* La signature est ajoutée par le gabarit (nom, métier) : on retire celle du texte, s'il y en a une. */
function stripSignature(text: string): string {
  const lines = text.trim().split(/\r?\n/);
  while (lines.length && /seynabou|graphiste|brand identity|^\s*$/i.test(lines[lines.length - 1])) lines.pop();
  return lines.join('\n').trim();
}

export function clientConfirmationEmail(o: Opts): { html: string; text: string; subject: string } {
  const v = o.variant ?? 'sombre';
  const acc = /^#[0-9A-Fa-f]{6}$/.test(o.accent) ? o.accent : '#00638E';
  const intro = stripSignature(o.intro);
  const paras = intro
    .split(/\n\s*\n/)
    .map((p) => `<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:1.65;color:#2b2b2b;">${nl2br(p.trim())}</p>`)
    .join('');
  const title = 'Votre demande a bien été reçue.';
  const steps: [string, string][] = [
    ["J'étudie votre demande", 'Avec attention, pour bien comprendre votre marque et vos besoins.'],
    ['Je vous réponds sous 48 h', 'Avec mes premières questions et une proposition pour la suite.'],
    ['On lance votre projet', 'Ensemble, à votre rythme, de la première idée au rendu final.'],
  ];

  const label = (t: string) =>
    `<p style="margin:0 0 14px;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${acc};">${esc(t)}</p>`;

  const recapRows = o.rows
    .map(
      ([l, val], i) =>
        `<tr><td valign="top" style="padding:12px 0;${i ? 'border-top:1px solid #e6ecef;' : ''}width:128px;font-family:${FONT};font-size:13px;color:#6b7378;">${esc(l)}</td>` +
        `<td valign="top" style="padding:12px 0;${i ? 'border-top:1px solid #e6ecef;' : ''}font-family:${FONT};font-size:15px;line-height:1.55;color:#111;">${nl2br(val)}</td></tr>`,
    )
    .join('');

  const stepRows = steps
    .map(
      ([t, d], i) =>
        `<tr><td valign="top" width="44" style="padding:0 0 18px;"><div style="width:30px;height:30px;line-height:30px;border-radius:15px;background:${v === 'sombre' ? acc : '#EAF2F6'};color:${v === 'sombre' ? '#fff' : acc};font-family:${FONT};font-size:14px;font-weight:700;text-align:center;">${i + 1}</div></td>` +
        `<td valign="top" style="padding:3px 0 18px;font-family:${FONT};"><div style="font-size:15px;font-weight:700;color:#111;">${esc(t)}</div><div style="font-size:14px;line-height:1.55;color:#5e666b;margin-top:2px;">${esc(d)}</div></td></tr>`,
    )
    .join('');

  const signature =
    `<div style="margin:4px 0 0;font-family:${FONT};"><div style="font-size:15px;font-weight:700;color:#111;">Seynabou Mbaye</div>` +
    `<div style="font-size:13px;color:#6b7378;margin-top:2px;">Graphiste | Brand Identity Designer, Dakar</div></div>`;

  const buttons =
    `<table role="presentation" cellpadding="0" cellspacing="0"><tr>` +
    `<td style="border-radius:12px;background:${acc};"><a href="${esc(o.siteUrl)}/realisations" style="display:inline-block;padding:14px 22px;font-family:${FONT};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">Voir mes réalisations</a></td>` +
    (o.whatsappUrl
      ? `<td width="10"></td><td style="border-radius:12px;border:1px solid #cfd8dc;"><a href="${esc(o.whatsappUrl)}" style="display:inline-block;padding:13px 20px;font-family:${FONT};font-size:15px;font-weight:600;color:#111;text-decoration:none;">WhatsApp</a></td>`
      : '') +
    `</tr></table>`;

  const footer =
    `<p style="margin:0;font-family:${FONT};font-size:12px;line-height:1.6;color:#8a9296;">Une précision à ajouter ? Répondez simplement à cet email.<br>` +
    `Vous recevez ce message car vous avez rempli le formulaire « Démarrer un projet » sur le site de Seynabou Mbaye.</p>`;

  const head =
    v === 'sombre'
      ? `<tr><td style="background:#000000;padding:34px 36px 38px;border-radius:20px 20px 0 0;">` +
        `<div style="font-family:${FONT};font-size:17px;font-weight:700;color:#ffffff;letter-spacing:-0.01em;">Seynabou Mbaye</div>` +
        `<div style="font-family:${FONT};font-size:12px;color:#8fa3ad;margin-top:3px;">Graphiste | Brand Identity Designer</div>` +
        `<div style="height:44px;line-height:44px;">&nbsp;</div>` +
        `<div style="display:inline-block;padding:6px 12px;border-radius:999px;background:#0b2a38;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:0.14em;color:#BFD8E3;text-transform:uppercase;">Demande reçue</div>` +
        `<h1 style="margin:16px 0 0;font-family:${FONT};font-size:34px;line-height:1.08;font-weight:700;letter-spacing:-0.02em;color:#ffffff;">${esc(title)}</h1>` +
        `<div style="margin-top:22px;height:4px;width:64px;border-radius:2px;background:linear-gradient(90deg,${acc},#BFD8E3);background-color:${acc};"></div>` +
        `</td></tr>`
      : `<tr><td style="padding:34px 36px 6px;">` +
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>` +
        `<td style="font-family:${FONT};font-size:16px;font-weight:700;color:#111;">Seynabou Mbaye</td>` +
        `<td align="right" style="font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${acc};">Demande reçue</td>` +
        `</tr></table>` +
        `<div style="height:1px;background:#e6ecef;margin:20px 0 30px;"></div>` +
        `<h1 style="margin:0;font-family:${FONT};font-size:42px;line-height:1.04;font-weight:700;letter-spacing:-0.03em;color:#111;">Merci ${esc(o.firstName)}.</h1>` +
        `<p style="margin:10px 0 0;font-family:${FONT};font-size:20px;font-weight:600;color:${acc};">${esc(title)}</p>` +
        `</td></tr>`;

  const recap =
    v === 'sombre'
      ? `<div style="margin:30px 0 0;padding:22px 24px 10px;border:1px solid #e6ecef;border-radius:16px;">${label('Votre demande')}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${recapRows}</table></div>`
      : `<div style="margin:30px 0 0;padding:22px 24px 10px;background:#F2F7F9;border-radius:16px;">${label('Récapitulatif de votre demande')}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${recapRows}</table></div>`;

  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#eef1f3;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">Merci ${esc(o.firstName)}, je reviens vers vous sous 48 h. Voici le récapitulatif de votre demande.</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef1f3;"><tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:20px;">
${head}
<tr><td style="padding:30px 36px 8px;">
${paras}
${signature}
${recap}
<div style="height:34px;line-height:34px;">&nbsp;</div>
${label('La suite')}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${stepRows}</table>
<div style="height:8px;line-height:8px;">&nbsp;</div>
${buttons}
</td></tr>
<tr><td style="padding:30px 36px 34px;"><div style="height:1px;background:#e6ecef;margin:0 0 20px;"></div>${footer}</td></tr>
</table></td></tr></table></body></html>`;

  const text =
    `${intro}\n\nSeynabou Mbaye\nGraphiste | Brand Identity Designer\n\nVotre demande\n` +
    o.rows.map(([l, val]) => `${l} : ${val}`).join('\n') +
    `\n\nLa suite\n` +
    steps.map(([t, d], i) => `${i + 1}. ${t} : ${d}`).join('\n') +
    `\n\nVoir mes réalisations : ${o.siteUrl}/realisations\n\nUne précision à ajouter ? Répondez simplement à cet email.`;

  return { html, text, subject: 'Votre demande a bien été reçue' };
}
