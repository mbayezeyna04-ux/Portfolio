import 'server-only';

/*
 * Envoi des emails avec Resend (https://resend.com), par son API.
 * Clé : RESEND_API_KEY (secrète). Adresse d'envoi : EMAIL_FROM.
 * Sans domaine vérifié dans Resend, l'adresse d'envoi est onboarding@resend.dev
 * et Resend n'accepte d'écrire qu'à l'adresse du compte Resend (l'alerte à Seynabou).
 */

const DEFAULT_FROM = 'Seynabou Mbaye <onboarding@resend.dev>';

export function emailFrom(): string {
  return (process.env.EMAIL_FROM ?? '').trim() || DEFAULT_FROM;
}

/** Vrai si un domaine vérifié est utilisé (sinon, impossible d'écrire aux clients). */
export function hasOwnDomain(): boolean {
  return !/@resend\.dev>?$/i.test(emailFrom());
}

export function isEmailConfigured(): boolean {
  return Boolean((process.env.RESEND_API_KEY ?? '').trim());
}

export async function sendEmail(mail: { to: string; subject: string; html: string; text: string; replyTo?: string }): Promise<boolean> {
  const key = (process.env.RESEND_API_KEY ?? '').trim();
  if (!key) return false;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: emailFrom(),
        to: [mail.to],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`[email] Resend a refusé l'envoi (${res.status}) :`, (await res.text()).slice(0, 300));
    return res.ok;
  } catch (e) {
    console.error('[email] Envoi impossible :', e instanceof Error ? e.message : e);
    return false;
  }
}

/* ---------- Mise en forme : sobre, dans l'identité du site, lisible sur téléphone ---------- */

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const nl2br = (s: string) => esc(s).replace(/\r?\n/g, '<br>');

/** Gabarit commun : fond blanc, texte noir, accent azur, une seule colonne de 560 px au plus. */
export function layout(opts: { preheader: string; title: string; body: string; accent?: string }): string {
  const acc = /^#[0-9A-Fa-f]{6}$/.test(opts.accent ?? '') ? opts.accent : '#00638E';
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(opts.title)}</title></head>
<body style="margin:0;padding:0;background:#f2f4f5;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(opts.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f4f5;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;">
<tr><td style="padding:28px 28px 8px;font-family:Urbanist,Helvetica,Arial,sans-serif;">
<div style="font-size:15px;font-weight:700;color:#000;letter-spacing:-0.01em;">Seynabou Mbaye</div>
<div style="height:3px;width:36px;background:${acc};border-radius:2px;margin:14px 0 22px;"></div>
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.25;color:#000;font-weight:700;">${esc(opts.title)}</h1>
${opts.body}
</td></tr>
<tr><td style="padding:18px 28px 26px;font-family:Urbanist,Helvetica,Arial,sans-serif;font-size:12px;color:#5e5e5a;">Seynabou Mbaye, Graphiste | Brand Identity Designer, Dakar</td></tr>
</table></td></tr></table></body></html>`;
}

export const paragraph = (text: string) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:#2b2b2b;">${nl2br(text)}</p>`;

export const field = (label: string, value: string) =>
  `<p style="margin:0 0 10px;font-size:15px;line-height:1.5;color:#2b2b2b;"><span style="display:block;font-size:12px;color:#5e5e5a;">${esc(label)}</span>${nl2br(value)}</p>`;

export const button = (label: string, href: string, accent = '#00638E') =>
  `<p style="margin:22px 0 6px;"><a href="${esc(href)}" style="display:inline-block;background:${/^#[0-9A-Fa-f]{6}$/.test(accent) ? accent : '#00638E'};color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 20px;border-radius:10px;">${esc(label)}</a></p>`;

/** Encadré gris pour le récapitulatif d'une demande. */
export const recapBox = (title: string, rows: [string, string][]) =>
  `<div style="margin:26px 0 8px;padding:18px 20px 8px;background:#f4f6f7;border-radius:12px;">` +
  `<p style="margin:0 0 14px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#00638E;">${esc(title)}</p>` +
  rows.map(([l, v]) => field(l, v)).join('') +
  `</div>`;

export const small = (text: string) => `<p style="margin:18px 0 0;font-size:13px;line-height:1.55;color:#5e5e5a;">${nl2br(text)}</p>`;
