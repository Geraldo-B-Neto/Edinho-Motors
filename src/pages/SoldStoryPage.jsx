import { useEffect } from 'react'
import Media from '../components/Media.jsx'
import VehicleArt from '../components/vehicle/VehicleArt.jsx'
import SoldCard from '../components/sold/SoldCard.jsx'
import CtaBanner from '../components/CtaBanner.jsx'
import Stars from '../components/Stars.jsx'
import Icon from '../components/Icon.jsx'
import SplitText from '../components/motion/SplitText.jsx'
import Reveal from '../components/motion/Reveal.jsx'
import NotFound from './NotFound.jsx'
import { Link } from '../lib/router.jsx'
import { brl, formatKm } from '../lib/negotiation.js'
import './SoldStoryPage.css'

/** História de uma troca: entrou × saiu, a volta, o passo a passo e o depoimento. */
export default function SoldStoryPage({ slug, content }) {
  const { sold, settings } = content
  const story = sold.find((s) => s.slug === slug)

  useEffect(() => {
    if (story) document.title = `${story.entered.label} por ${story.left.label} | ${settings.siteName}`
  }, [story, settings.siteName])

  if (!story) return <NotFound />
  const receive = story.direction === 'recebe'
  const others = sold.filter((s) => s.slug !== slug).slice(0, 3)
  const date = story.date ? new Date(`${story.date}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }) : null

  const side = (label, v, image) => (
    <figure className="story-hero__car">
      <Media
        image={image}
        alt=""
        className="story-hero__art"
        width={1000}
        fallback={<VehicleArt category={v.category} color={v.color} tone="dark" />}
      />
      <figcaption>
        <small>{label}</small>
        <strong className="display">{v.label}</strong>
        {v.km ? <span>{formatKm(v.km)}</span> : null}
      </figcaption>
    </figure>
  )

  return (
    <div key={slug}>
      <section className="story-hero section--dark" aria-labelledby="story-title">
        <div className="container">
          <Reveal as="nav" className="crumbs" aria-label="Você está em" variant="fade">
            <ol>
              <li>
                <Link to="/">Início</Link>
              </li>
              <li>
                <Link to="/vendidos">Vendidos!</Link>
              </li>
              <li aria-current="page">{story.client}</li>
            </ol>
          </Reveal>
          <Reveal as="p" className="eyebrow story-hero__eyebrow" variant="fade">
            Catira fechada{date ? ` · ${date}` : ''}
          </Reveal>
          <SplitText
            as="h1"
            id="story-title"
            className="story-hero__title display"
            text={`${story.client} trocou o ${story.entered.label} no ${story.left.label}.`}
          />
          <div className="story-hero__swap">
            {side('Entrou na troca', story.entered, null)}
            <span className="story-hero__arrow" aria-hidden="true">
              →
            </span>
            {side('Saiu da loja', story.left, story.image)}
          </div>
        </div>
      </section>

      <section className="story-metrics" aria-label="Números da negociação">
        <dl className="container story-metrics__grid">
          <div className={receive ? 'is-receive' : 'is-pay'}>
            <dt>{receive ? 'Cliente recebeu de volta' : 'Cliente pagou de volta'}</dt>
            <dd className="num">{brl(story.volta)}</dd>
          </div>
          <div>
            <dt>para fechar o negócio</dt>
            <dd className="num">
              {story.days} {story.days === 1 ? 'dia' : 'dias'}
            </dd>
          </div>
          <div>
            <dt>de avaliação no pátio</dt>
            <dd className="num">{story.evaluationMinutes} min</dd>
          </div>
          <div>
            <dt>forma de pagamento</dt>
            <dd className="story-metrics__text">{story.payment}</dd>
          </div>
        </dl>
      </section>

      <section className="section" aria-labelledby="story-steps-title">
        <div className="container story-body">
          <div>
            <p className="eyebrow">Como foi</p>
            <h2 id="story-steps-title" className="sec-head__title display">
              Do pátio à chave na mão
            </h2>
            {story.steps?.length > 0 && (
              <ol className="story-steps">
                {story.steps.map((s, i) => (
                  <Reveal as="li" key={s.title} className="story-step" delay={i * 0.08}>
                    <span className="story-step__num num">{i + 1}</span>
                    <div>
                      <h3 className="display">{s.title}</h3>
                      <p>{s.text}</p>
                    </div>
                  </Reveal>
                ))}
              </ol>
            )}
          </div>
          <Reveal as="figure" className="story-quote" delay={0.1}>
            <Stars value={story.rating} />
            <blockquote className="display">“{story.quote}”</blockquote>
            <figcaption>
              <strong>{story.client}</strong> · {story.city}
            </figcaption>
            {story.video && (
              <a href={story.video} className="btn btn--ghost" target="_blank" rel="noreferrer">
                <Icon name="play" /> Ver o vídeo da entrega
              </a>
            )}
          </Reveal>
        </div>
      </section>

      <CtaBanner id="cta-historia" title="Quanto vale o seu na troca?" settings={settings} />

      {others.length > 0 && (
        <section className="section section--dark" aria-labelledby="story-more">
          <div className="container">
            <header className="sec-head">
              <p className="eyebrow">Mais trocas</p>
              <h2 id="story-more" className="sec-head__title display">
                Outras catiras fechadas
              </h2>
              <Link to="/vendidos" className="btn btn--ghost">
                Ver todas
              </Link>
            </header>
            <div className="sold-teaser__grid">
              {others.map((s, i) => (
                <SoldCard key={s.slug} story={s} delay={i * 0.06} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
