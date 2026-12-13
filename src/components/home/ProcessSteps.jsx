import SplitText from '../motion/SplitText.jsx'
import Reveal from '../motion/Reveal.jsx'
import { Link } from '../../lib/router.jsx'
import './ProcessSteps.css'

export default function ProcessSteps({ steps }) {
  return (
    <section id="como-funciona" className="steps section" aria-labelledby="steps-title">
      <div className="container">
        <header className="sec-head">
          <Reveal as="p" className="meta" variant="fade">
            05 — Como funciona a troca
          </Reveal>
          <SplitText as="h2" id="steps-title" className="sec-head__title display" text="Três passos entre o seu carro e o próximo." />
          <Reveal delay={0.2}>
            <Link to="/negociacao" className="link-arrow">
              Começar agora
            </Link>
          </Reveal>
        </header>
        <ol className="steps__list">
          {steps.map((step, i) => (
            <Reveal as="li" key={step._key ?? i} className="steps__item" delay={i * 0.1}>
              <span className="steps__num num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="steps__title display">{step.title}</h3>
              <p className="steps__text">{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
