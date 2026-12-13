import Media from '../Media.jsx'
import SplitText from '../motion/SplitText.jsx'
import Reveal from '../motion/Reveal.jsx'
import './Influencer.css'

/** "@edinhomotors" a partir da URL do perfil. */
function handleFrom(url) {
  const m = String(url ?? '').match(/instagram\.com\/([^/?#]+)/i)
  return m ? `@${m[1]}` : ''
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
    </svg>
  )
}

/** Bio do Edinho, o catireiro influencer, e destaque para os Reels do Instagram. */
export default function Influencer({ settings }) {
  const info = settings.influencer
  if (!info) return null
  const profile = settings.social?.instagram
  const handle = handleFrom(profile)
  const quote = settings.catchphrases?.onScreen

  return (
    <section id="edinho" className="influencer section section--cream" aria-labelledby="influencer-title">
      <div className="container">
        <div className="influencer__bio">
          <Media
            image={info.portrait}
            alt={`${info.name}, ${info.role}`}
            className="influencer__portrait"
            width={1000}
            fallback={
              <span className="influencer__placeholder">
                <span className="meta">Foto do {info.name}</span>
              </span>
            }
          />

          <div className="influencer__text">
            <Reveal as="p" className="meta" variant="fade">
              04 — {info.role}
            </Reveal>
            <SplitText as="h2" id="influencer-title" className="influencer__title display" text={info.title} />
            <Reveal as="p" className="influencer__lead" delay={0.2}>
              {info.bio}
            </Reveal>

            {quote && (
              <Reveal as="blockquote" className="influencer__quote" delay={0.3}>
                <p>“{quote}”</p>
                <footer className="meta">Bordão do {info.name} · em todo vídeo</footer>
              </Reveal>
            )}

            <Reveal as="dl" className="influencer__stats" delay={0.4}>
              {info.stats.map((s) => (
                <div key={s.label}>
                  <dt className="meta">{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </Reveal>
          </div>
        </div>

        <div className="influencer__feed-head">
          <div>
            <p className="meta">No Instagram{handle ? ` · ${handle}` : ''}</p>
            <h3 className="influencer__feed-title display">{info.feedTitle}</h3>
          </div>
          {profile && (
            <a href={profile} className="btn btn--dark" target="_blank" rel="noreferrer">
              <InstagramIcon /> Seguir no Instagram
            </a>
          )}
        </div>

        <ul className="influencer__reels">
          {info.reels.map((r, i) => (
            <Reveal as="li" key={r._key ?? i} delay={i * 0.06}>
              <a href={r.url ?? profile} className="influencer__reel" target="_blank" rel="noreferrer">
                <span className="influencer__cover">
                  <Media
                    image={r.cover}
                    alt=""
                    className="influencer__cover-img"
                    reveal={false}
                    fallback={
                      <span className="influencer__placeholder">
                        <span className="meta">Capa do Reel</span>
                      </span>
                    }
                  />
                  <span className="influencer__play" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5.5v13l11-6.5z" />
                    </svg>
                  </span>
                </span>
                <span className="influencer__reel-title">{r.title}</span>
                <span className="meta">Reel · {r.views} views</span>
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
