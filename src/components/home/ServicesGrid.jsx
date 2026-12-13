import Icon from '../Icon.jsx'
import Reveal from '../motion/Reveal.jsx'
import { Link } from '../../lib/router.jsx'
import './ServicesGrid.css'

/*
 * Atalho para os serviços, logo no começo da home.
 * No celular vira uma faixa que desliza para o lado; no desktop, colunas com traço fino.
 */
export default function ServicesGrid({ services }) {
  return (
    <section id="servicos" className="services" aria-labelledby="services-title">
      <div className="container">
        <header className="services__head">
          <h2 id="services-title" className="meta">
            Serviços · o que você precisa hoje?
          </h2>
          <span className="services__hint meta" aria-hidden="true">
            Deslize →
          </span>
        </header>
        <ul className="services__list">
          {services.map((s, i) => (
            <Reveal as="li" key={s.slug} className="services__item" delay={i * 0.05}>
              <Link to={`/servicos/${s.slug}`} className="services__tile">
                <span className="services__top">
                  <span className="services__icon">
                    <Icon name={s.icon} />
                  </span>
                  <span className="services__num num">{String(i + 1).padStart(2, '0')}</span>
                </span>
                <strong className="services__name">{s.title}</strong>
                <span className="services__tagline">{s.tagline}</span>
                <span className="services__go" aria-hidden="true">
                  →
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
