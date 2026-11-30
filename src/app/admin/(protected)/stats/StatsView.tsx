import { Head } from '../Head';

export type Summary = {
  views: number;
  visitors: number;
  projectViews: number;
  messages: number;
  top: { slug: string; n: number }[];
  pages: { path: string; n: number }[];
  weeks: { week: string; n: number }[];
};

const PAGE_NAMES: Record<string, string> = { '/': 'Accueil', '/realisations': 'Réalisations', '/a-propos': 'À propos', '/contact': 'Contact', '/mentions-legales': 'Mentions légales' };
const nf = new Intl.NumberFormat('fr-FR');
const pct = (a: number, b: number) => (b ? `${(Math.round((a / b) * 1000) / 10).toLocaleString('fr-FR')} %` : '0 %');

export function StatsView({ s, titles, error }: { s: Summary; titles: Record<string, string>; error: boolean }) {
  const name = (slug: string) => titles[slug] ?? slug;

  // 12 dernières semaines, y compris celles sans visite.
  const monday = new Date();
  monday.setUTCHours(0, 0, 0, 0);
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  const weeks = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(monday);
    d.setUTCDate(d.getUTCDate() - 7 * (11 - i));
    const key = d.toISOString().slice(0, 10);
    return { label: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'numeric', timeZone: 'UTC' }), n: s.weeks.find((w) => w.week === key)?.n ?? 0 };
  });
  const maxWeek = Math.max(1, ...weeks.map((w) => w.n));
  const maxTop = Math.max(1, ...s.top.map((t) => t.n));

  return (
    <>
      <Head title="Statistiques" sub="Les 30 derniers jours." />
      {error ? <p className="ex">Les statistiques n&apos;ont pas pu être chargées. Réessaie dans un instant.</p> : null}
      {!error && !s.views ? (
        <p className="ex">Aucune visite comptée pour l&apos;instant : les chiffres se rempliront dès que ton site public recevra des visites.</p>
      ) : null}
      <div className="kpis">
        <div className="card">
          <b>{nf.format(s.projectViews)}</b>
          <span>Vues des projets</span>
        </div>
        <div className="card">
          <b>{nf.format(s.messages)}</b>
          <span>Messages reçus</span>
        </div>
        <div className="card">
          <b style={{ fontSize: s.top[0] && name(s.top[0].slug).length > 10 ? 22 : undefined }}>{s.top[0] ? name(s.top[0].slug) : 'Aucun'}</b>
          <span>Projet le plus vu</span>
        </div>
        <div className="card">
          <b>{pct(s.messages, s.visitors)}</b>
          <span>Visiteurs qui t&apos;écrivent</span>
        </div>
      </div>
      <div className="two mb">
        <div className="card">
          <h2>Vues des projets par semaine</h2>
          <div className="bars" role="img" aria-label={`Vues des projets sur 12 semaines : ${weeks.map((w) => `${w.label} ${w.n}`).join(', ')}`}>
            {weeks.map((w) => (
              <div key={w.label} style={{ height: `${Math.max(2, (w.n / maxWeek) * 100)}%`, opacity: w.n ? 0.85 : 0.25 }} title={`${w.n} vue${w.n > 1 ? 's' : ''}`}>
                <span>{w.label}</span>
              </div>
            ))}
          </div>
          <div style={{ height: 22 }} />
        </div>
        <div className="card">
          <h2>Projets les plus vus</h2>
          {s.top.length ? (
            s.top.map((t) => (
              <div className="hb" key={t.slug}>
                <span>{name(t.slug)}</span>
                <i style={{ width: `${(t.n / maxTop) * 100}%` }} />
                <span style={{ textAlign: 'right' }}>{nf.format(t.n)}</span>
              </div>
            ))
          ) : (
            <p className="sub" style={{ margin: 0 }}>Pas encore de vues.</p>
          )}
        </div>
      </div>
      <div className="card">
        <h2>Visites du site</h2>
        <p className="sub" style={{ margin: '-6px 0 14px', fontSize: 13 }}>
          {nf.format(s.views)} page{s.views > 1 ? 's' : ''} vue{s.views > 1 ? 's' : ''} par environ {nf.format(s.visitors)} visiteur{s.visitors > 1 ? 's' : ''}. Comptées sans cookie ni adresse IP ; tes propres visites ne sont pas comptées.
        </p>
        {s.pages.map((p) => (
          <div className="hb" key={p.path}>
            <span>{PAGE_NAMES[p.path] ?? (p.path.startsWith('/realisations/') ? name(p.path.split('/')[2]) : p.path)}</span>
            <i style={{ width: `${(p.n / Math.max(1, s.pages[0]?.n ?? 1)) * 100}%` }} />
            <span style={{ textAlign: 'right' }}>{nf.format(p.n)}</span>
          </div>
        ))}
      </div>
    </>
  );
}
