import { createHmac } from 'node:crypto';
import { after, NextResponse, type NextRequest } from 'next/server';
import { PAGES } from '@/content/site';
import { button, emailFrom, field, hasOwnDomain, isEmailConfigured, layout, paragraph, recapBox, sendEmail, small } from '@/lib/email';
import { isGmailConfigured, sendGmail } from '@/lib/gmail';
import { SITE_URL } from '@/lib/site-url';
import { supabaseSecretKey } from '@/lib/supabase/secret';
import { createServiceClient } from '@/lib/supabase/service';

/*
 * Route serveur du formulaire de contact (page « Démarrer un projet »).
 * 1. Validation (identique à celle du formulaire), champ piège contre les robots.
 * 2. Limitation des envois répétés par adresse IP (empreinte seulement).
 * 3. Enregistrement dans messages, statut « nouveau ».
 * 4. Alerte à Seynabou (Resend) et confirmation au client avec le récapitulatif de sa demande
 *    (Gmail tant qu'il n'y a pas de domaine, sinon Resend), si activées.
 *    Les emails partent après la réponse : le visiteur n'attend pas. S'ils échouent, le message reste enregistré.
 */

export const dynamic = 'force-dynamic';

const EMAIL = /^\S+@\S+\.\S+$/;
const LIMITS = [
  { minutes: 10, max: 3 },
  { minutes: 24 * 60, max: 10 },
];

type Body = { name?: unknown; email?: unknown; phone?: unknown; projectType?: unknown; message?: unknown; website?: unknown; elapsed?: unknown };

const fail = (status: number, error: string, field?: string) => NextResponse.json({ ok: false, error, field }, { status });

/** Empreinte de l'IP (HMAC avec la clé secrète) : on peut compter les envois sans garder l'adresse. */
function ipHash(req: NextRequest): string {
  const ip =
    req.headers.get('x-nf-client-connection-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'inconnue';
  return createHmac('sha256', supabaseSecretKey() || 'portfolio').update(ip).digest('hex').slice(0, 40);
}

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return fail(400, 'Le message est illisible. Rechargez la page, puis réessayez.');
  }

  // Champ piège rempli, ou formulaire envoyé en moins de 2 secondes : robot.
  // On répond comme si tout allait bien, sans rien enregistrer.
  const elapsed = Number(body.elapsed);
  if (String(body.website ?? '').trim() || (Number.isFinite(elapsed) && elapsed < 2000)) return NextResponse.json({ ok: true });

  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim();
  const phone = String(body.phone ?? '').trim();
  const projectType = String(body.projectType ?? '').trim();
  const message = String(body.message ?? '').trim();

  // Mêmes règles et mêmes messages que le formulaire.
  if (!name) return fail(400, 'Indiquez votre nom.', 'name');
  if (name.length > 120) return fail(400, 'Votre nom est trop long.', 'name');
  if (!EMAIL.test(email) || email.length > 254) return fail(400, 'Indiquez une adresse email valide.', 'email');
  if (phone.length > 40) return fail(400, 'Le numéro de téléphone est trop long.', 'phone');
  if (!PAGES.contact.projectTypes.includes(projectType)) return fail(400, 'Choisissez le type de projet.', 'projectType');
  if (message.length < 10) return fail(400, 'Décrivez votre projet en quelques mots.', 'message');
  if (message.length > 5000) return fail(400, 'Votre message est trop long (5000 caractères au maximum).', 'message');

  const sb = createServiceClient();
  if (!sb) {
    console.error('[contact] SUPABASE_SECRET_KEY manque dans Netlify : message non enregistré.');
    return fail(503, "L'envoi n'est pas possible pour le moment. Réessayez un peu plus tard.");
  }

  try {
    // Limitation des envois répétés.
    const hash = ipHash(req);
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const { data: recent } = await sb.from('contact_attempts').select('created_at').eq('ip_hash', hash).gte('created_at', since);
    const times = (recent ?? []).map((r) => new Date(r.created_at as string).getTime());
    const blocked = LIMITS.some(({ minutes, max }) => times.filter((t) => t > Date.now() - minutes * 60000).length >= max);
    if (blocked) return fail(429, 'Vous avez envoyé plusieurs messages en peu de temps. Réessayez un peu plus tard.');
    await sb.from('contact_attempts').insert({ ip_hash: hash });
    await sb.from('contact_attempts').delete().lt('created_at', since);

    // Enregistrement.
    const { data: saved, error } = await sb
      .from('messages')
      .insert({ name, email, phone, project_type: projectType, body: message, status: 'nouveau' })
      .select('id')
      .single();
    if (error) throw new Error(error.message);

    // Emails : lus et envoyés après la réponse, pour que le visiteur n'attende pas.
    const { data: s } = await sb
      .from('settings')
      .select('email, notify_enabled, notify_email, confirm_enabled, confirm_text, accent_color')
      .maybeSingle();
    const accent = (s?.accent_color as string) || '#00638E';
    const canConfirm = isGmailConfigured() || (isEmailConfigured() && hasOwnDomain());
    const confirm = Boolean(s?.confirm_enabled && canConfirm);

    after(async () => {
      const jobs: Promise<boolean>[] = [];

      if (isEmailConfigured() && s?.notify_enabled && EMAIL.test(s.notify_email ?? '')) {
        const link = `${SITE_URL}/admin/messages?id=${saved.id}`;
        jobs.push(
          sendEmail({
            to: s.notify_email,
            replyTo: email,
            subject: `Nouveau message de ${name}`,
            html: layout({
              accent,
              preheader: `${projectType} : ${message.slice(0, 90)}`,
              title: 'Nouveau message sur ton site',
              body:
                field('Nom', name) +
                field('Email', email) +
                (phone ? field('Téléphone', phone) : '') +
                field('Type de projet', projectType) +
                field('Message', message) +
                button('Lire dans le dashboard', link, accent),
            }),
            text: `Nouveau message sur ton site\n\nNom : ${name}\nEmail : ${email}\n${phone ? `Téléphone : ${phone}\n` : ''}Type de projet : ${projectType}\n\n${message}\n\nLire dans le dashboard : ${link}`,
          }),
        );
      }

      // Confirmation au client, avec le récapitulatif de ce qu'il a rempli.
      if (confirm) {
        const firstName = name.split(/\s+/)[0];
        const intro = (String(s?.confirm_text ?? '').trim() ||
          `Bonjour {prénom},\n\nMerci pour votre message, je l'ai bien reçu. Je reviens vers vous sous 48 heures pour en parler.\n\nÀ très vite,\nSeynabou Mbaye\nGraphiste | Brand Identity Designer`
        ).replace(/\{\s*pr[ée]nom\s*\}/gi, firstName);
        const rows: [string, string][] = [
          ['Nom', name],
          ['Email', email],
          ...(phone ? ([['Téléphone', phone]] as [string, string][]) : []),
          ['Type de projet', projectType],
          ['Votre message', message],
        ];
        const html = layout({
          accent,
          preheader: 'Votre brief est bien reçu. Voici le récapitulatif de votre demande.',
          title: 'Votre brief est bien reçu',
          body:
            intro
              .split(/\n\s*\n/)
              .map((p) => paragraph(p.trim()))
              .join('') +
            recapBox('Récapitulatif de votre demande', rows) +
            small("Une précision à ajouter ? Répondez simplement à cet email.\nVous recevez ce message parce que vous avez rempli le formulaire « Démarrer un projet » sur le site de Seynabou Mbaye."),
        });
        const text =
          `${intro}\n\nRécapitulatif de votre demande\n` +
          rows.map(([l, v]) => `${l} : ${v}`).join('\n') +
          `\n\nUne précision à ajouter ? Répondez simplement à cet email.`;
        const mail = { to: email, replyTo: EMAIL.test(s?.email ?? '') ? s!.email : undefined, subject: 'Votre brief est bien reçu', html, text };
        jobs.push(isGmailConfigured() ? sendGmail(mail) : sendEmail(mail));
      }

      if (!jobs.length) console.warn(`[contact] Aucun email envoyé (Resend : ${isEmailConfigured() ? emailFrom() : 'non configuré'}, Gmail : ${isGmailConfigured() ? 'oui' : 'non'}).`);
      await Promise.allSettled(jobs);
    });

    return NextResponse.json({ ok: true, recap: confirm });

  } catch (e) {
    console.error('[contact] Enregistrement impossible :', e instanceof Error ? e.message : e);
    return fail(500, "L'envoi n'a pas pu se faire pour le moment. Réessayez dans un instant.");
  }
}
