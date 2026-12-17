import 'server-only';
import nodemailer from 'nodemailer';

/*
 * Envoi par Gmail (SMTP), utilisé pour l'email de confirmation au client tant qu'il n'y a pas
 * de nom de domaine vérifié dans Resend. Variables Netlify :
 *   GMAIL_USER         : l'adresse Gmail (ex. mbayezeyna04@gmail.com)
 *   GMAIL_APP_PASSWORD : le « mot de passe d'application » Google (secret, 16 lettres)
 * Le jour où un domaine est vérifié dans Resend, il suffit de supprimer ces deux variables.
 */

export function isGmailConfigured(): boolean {
  return Boolean((process.env.GMAIL_USER ?? '').trim() && (process.env.GMAIL_APP_PASSWORD ?? '').trim());
}

export async function sendGmail(mail: { to: string; subject: string; html: string; text: string; replyTo?: string }): Promise<boolean> {
  if (!isGmailConfigured()) return false;
  const user = process.env.GMAIL_USER!.trim();
  try {
    const transport = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user, pass: process.env.GMAIL_APP_PASSWORD!.replace(/\s+/g, '') },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });
    await transport.sendMail({
      from: { name: 'Seynabou Mbaye', address: user },
      to: mail.to,
      replyTo: mail.replyTo || user,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
    return true;
  } catch (e) {
    console.error('[gmail] Envoi impossible :', e instanceof Error ? e.message : e);
    return false;
  }
}
