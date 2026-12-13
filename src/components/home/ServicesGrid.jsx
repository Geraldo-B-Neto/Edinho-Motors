import Icon from '../Icon.jsx'
import SplitText from '../motion/SplitText.jsx'
import Reveal from '../motion/Reveal.jsx'
import { Link } from '../../lib/router.jsx'
import './ServicesGrid.css'

export default function ServicesGrid({ services }) {
  return (
    <section id="servicos" className="services section" aria-labelledby="services-title">
      <div className="container">
        <header className="sec-head">
          <Reveal as="p" className="eyebrow" variant="fade">
            Serviços
          </Reveal>
          <SplitText as="h2" id="services-title" className="sec-head__title display" text="Mais que vender carro: resolver o negócio." />
        </header>
        <ul className="services__grid">
          {services.map((s, i) => (
            <Reveal as="li" key={s.slug} className={`services__item ${i === 0 ? 'is-main' : ''}`} delay={i * 0.06}>
              <Link to={`/servicos/${s.slug}`} className="services__tile">
                <span className="services__icon">
                  <Icon name={s.icon} />
                </span>
                <span className="services__num num">{String(i + 1).padStart(2, '0')}</span>
                <strong className="services__name display">{s.title}</strong>
                <span className="services__tagline">{s.tagline}</span>
                <span className="link-arrow">Ver como funciona</span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
