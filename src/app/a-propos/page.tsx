import type { Metadata } from 'next';
import Image from 'next/image';
import { AboutWords } from '@/components/AboutWords';
import { Cta } from '@/components/Cta';
import { Icon } from '@/components/Icon';
import { Words } from '@/components/Roll';
import { Tools } from '@/components/Tools';
import { getAbout, getPhotos } from '@/content/site';

export const metadata: Metadata = {
  title: 'À propos',
  description:
    "Graphiste spécialisée en identité visuelle et basée à Dakar, j'accompagne entreprises, institutions et entrepreneurs, de la création du logo jusqu'à chacun de leurs supports.",
  alternates: { canonical: '/a-propos' },
};

export default async function AboutPage() {
  const [about, photos] = await Promise.all([getAbout(), getPhotos()]);

  return (
    <>
      <section className="wrap ptop" style={{ paddingBottom: 'clamp(64px,9vw,120px)' }}>
        <div className="ab">
          <div className="ph rv">
            <Image src={photos.about.path} alt={photos.about.alt} width={photos.about.width} height={photos.about.height} sizes="(max-width:760px) 92vw, 540px" />
          </div>
          <div className="tx">
            <h1 className="big" style={{ fontSize: 'clamp(48px,7vw,96px)' }}>
              <Words text={about.title} />
            </h1>
            <AboutWords paragraphs={about.paragraphs} />
          </div>
        </div>
      </section>

      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <p className="lbl rv">{about.skillsLabel}</p>
          <div className="skc">
            {about.skills.map((k) => (
              <article className="rv" key={k.title}>
                <div className="ico">
                  <Icon name={k.icon} />
                </div>
                <h3>{k.title}</h3>
                <ul>
                  {k.tags.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <p className="lbl rv">{about.toolsLabel}</p>
          <Tools tools={about.tools} />
        </div>
      </section>

      <Cta />
    </>
  );
}
