import Link from 'next/link';
import { Roll } from './Roll';
import { PAGES } from '@/content/site';

/* Bloc final « Faisons parler votre marque », sur le dégradé de marque. */
export function Cta() {
  const { titleLines, text, button } = PAGES.cta;
  return (
    <section className="band">
      <div className="wrap">
        <div className="ctab rv">
          <h2 className="t">
            {titleLines[0]}
            <br />
            {titleLines[1]}
          </h2>
          <p>{text}</p>
          <Link className="btn wht" href="/contact">
            <Roll>{button}</Roll>
          </Link>
        </div>
      </div>
    </section>
  );
}
