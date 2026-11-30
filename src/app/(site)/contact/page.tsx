import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';
import { SocialLink } from '@/components/Footer';
import { Icon } from '@/components/Icon';
import { Roll, Words } from '@/components/Roll';
import { FALLBACK, PAGES } from '@/content/site';
import { getFaq, getSettings } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Démarrer un projet',
  description: PAGES.contact.intro,
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const [settings, faq] = await Promise.all([getSettings(), getFaq()]);
  const t = PAGES.contact;

  return (
    <section className="wrap ptop" style={{ paddingBottom: 100 }}>
      <h1 className="big" style={{ fontSize: 'clamp(48px,8vw,110px)' }}>
        <Words text={t.titleLines[0]} />
        <br />
        <Words text={t.titleLines[1]} />
      </h1>
      <p className="rv">{t.intro}</p>
      <div className="cgrid">
        <ContactForm projectTypes={t.projectTypes} successTitle={t.successTitle} successText={t.successText} />
        <div className="cinfo rv">
          <a href={`mailto:${settings.email}`}>
            <span className="ci">
              <Icon name="mail" />
            </span>
            <div>
              <span>Email</span>
              <b>
                <Roll>{settings.email}</Roll>
              </b>
            </div>
          </a>
          {settings.socials.filter((s) => s.handle).map((s) => (
            <SocialLink key={s.name} social={s}>
              <span className="ci">
                <Icon name={s.icon} />
              </span>
              <div>
                <span>{s.name}</span>
                <b>
                  <Roll>{s.handle}</Roll>
                </b>
              </div>
            </SocialLink>
          ))}
          {settings.whatsapp ? (
            <p className="wa">
              {t.whatsappLabel} <b>{settings.whatsapp}</b>
            </p>
          ) : null}
          {/* Mention affichée tant que les coordonnées d'exemple n'ont pas été remplacées dans les Paramètres. */}
          {settings.whatsapp === FALLBACK.settings.whatsapp ? <p className="note">{t.exampleNote}</p> : null}
          <div className="faq rv">
            <p className="lbl">{faq.title}</p>
            {faq.items.map((q) => (
              <details key={q.question}>
                <summary>
                  {q.question}
                  <Icon name="plus" />
                </summary>
                <p>{q.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
