import Image from 'next/image';
import Link from 'next/link';
import { Cta } from '@/components/Cta';
import { Icon } from '@/components/Icon';
import { BeltCard } from '@/components/ProjectCard';
import { ProcessStack } from '@/components/ProcessStack';
import { Ribbon } from '@/components/Ribbon';
import { Roll, Words } from '@/components/Roll';
import { getFeaturedProjects, getHome, getPhotos, getProcess } from '@/lib/content';

export const metadata = { alternates: { canonical: '/' } };

export default async function HomePage() {
  const [home, process, photos, featured] = await Promise.all([getHome(), getProcess(), getPhotos(), getFeaturedProjects()]);

  return (
    <>
      <section className="wrap hero anim">
        <div className="txt">
          <h1 className="big">
            <Words text={home.firstName} />
            <br />
            <Words text={home.lastName} />
          </h1>
          <p className="role fade" style={{ animationDelay: '.45s' }}>
            {home.roleParts[0]}
            {home.roleParts[1] ? (
              <>
                <i>|</i>
                {home.roleParts[1]}
              </>
            ) : null}
          </p>
          <p className="lead fade" style={{ animationDelay: '.6s' }}>
            {home.tagline}
          </p>
          <div className="links fade" style={{ animationDelay: '.8s' }}>
            <Link className="btn pri" href="/realisations">
              <Roll>{home.primaryButton}</Roll>
            </Link>
            <Link className="btn sec" href="/contact">
              <Roll>{home.secondaryButton}</Roll>
            </Link>
          </div>
        </div>
        <div className="pic">
          <Image src={photos.home.path} alt={photos.home.alt} width={photos.home.width} height={photos.home.height} priority sizes="(max-width:760px) 330px, 600px" />
        </div>
        <Ribbon />
        <div className="hfade" />
      </section>

      <section className="band" style={{ paddingBottom: 0 }}>
        <div className="wrap head">
          <h2 className="h2 sm beam rv">{home.featuredTitle}</h2>
        </div>
        <div className="track rv">
          <div className="belt">
            {featured.map((p) => (
              <BeltCard key={p.slug} p={p} />
            ))}
            {featured.map((p) => (
              <BeltCard key={`${p.slug}-copie`} p={p} copy />
            ))}
          </div>
        </div>
      </section>

      <section className="band halo">
        <div className="wrap">
          <p className="lbl rv">{home.servicesLabel}</p>
          <div className="sv">
            {home.services.map((s) => (
              <Link key={s.name} className="sr rv" href="/realisations">
                <span className="sn">
                  <Icon name={s.icon} />
                  {s.name}
                </span>
                <span className="sd">{s.description}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="band halo" style={{ paddingTop: 0 }}>
        <div className="wrap proc">
          <div className="side">
            <h2 className="h2 sm rv">{process.title}</h2>
            <p className="rv">{process.intro}</p>
            <small className="rv">{process.duration}</small>
          </div>
          <ProcessStack steps={process.steps} />
        </div>
      </section>

      <Cta />
    </>
  );
}
