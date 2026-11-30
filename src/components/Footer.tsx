import Link from 'next/link';
import { Icon } from './Icon';
import { PAGES, type Social } from '@/content/site';

export function Footer({ socials }: { socials: Social[] }) {
  return (
    <footer>
      <div className="wrap">
        <span>
          {PAGES.footer.copyright}
          <Link className="fl" href="/mentions-legales">
            {PAGES.footer.legalLink}
          </Link>
        </span>
        <div className="soc">
          {socials.map((s) => (
            <SocialLink key={s.name} social={s} aria-label={s.name} title={s.name}>
              <Icon name={s.icon} />
              <span className="sr-only">{s.name}</span>
            </SocialLink>
          ))}
        </div>
      </div>
    </footer>
  );
}

/* Lien vers un réseau : l'adresse réelle si elle est renseignée, sinon la page Contact (comme la maquette). */
export function SocialLink({
  social,
  children,
  ...rest
}: { social: Social; children: React.ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (social.url) {
    return (
      <a href={social.url} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href="/contact" {...rest}>
      {children}
    </Link>
  );
}
