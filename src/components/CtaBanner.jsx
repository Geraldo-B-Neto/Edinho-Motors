import VehiclePhoto from './vehicle/VehiclePhoto.jsx'
import SplitText from './motion/SplitText.jsx'
import Reveal from './motion/Reveal.jsx'
import { WhatsIcon } from './Icon.jsx'
import { Link } from '../lib/router.jsx'
import { whatsappLink } from '../config/site.js'
import './CtaBanner.css'

/*
 * CTA principal: faixa em movimento, título, benefícios, "Minha negociação"
 * como ação principal e o WhatsApp (com mensagem pronta) como secundária.
 */
export default function CtaBanner({ id = 'cta', title, settings, vehicle, message, primary }) {
  const benefits = settings.ctaBenefits ?? []
  const whats = whatsappLink(message ?? `Olá! Quero avaliar meu carro na troca.`, settings.whatsapp)
  const main = primary ?? { to: '/negociacao', label: 'Montar minha negociação' }
  const cp = settings.catchphrases ?? {}
  const words = [cp.hello, cp.catira, cp.callZap, cp.onScreen, 'A volta é calculada na hora'].filter(Boolean)

  return (
    <section id={id} className="cta-x section--dark" aria-labelledby={`${id}-title`}>
      <div className="cta-x__marquee" aria-hidden="true">
        <div className="cta-x__track">
          {Array.from({ length: 2 }, (_, k) => (
            <span key={k} className="cta-x__group">
              {words.map((w) => (
                <span key={w} className="cta-x__word display">
                  {w} <span className="cta-x__dot">·</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <div className="container cta-x__grid">
        <div>
          <SplitText as="h2" id={`${id}-title`} className="cta-x__title display" text={title ?? settings.ctaTitle} stagger={0.05} />
          <Reveal as="p" className="cta-x__lead" delay={0.2}>
            {settings.ctaLead}
          </Reveal>
          <ul className="cta-x__benefits">
            {benefits.map((b, i) => (
              <Reveal as="li" key={b} delay={0.3 + i * 0.07}>
                <span aria-hidden="true">✓</span> {b}
              </Reveal>
            ))}
          </ul>
          <Reveal className="cta-x__actions" delay={0.45}>
            {main.onClick ? (
              <button type="button" className="btn btn--light" onClick={main.onClick}>
                {main.label}
              </button>
            ) : (
              <Link to={main.to} className="btn btn--light">
                {main.label}
              </Link>
            )}
            <a href={whats} className="btn btn--whats" target="_blank" rel="noreferrer">
              <WhatsIcon /> {cp.catira ?? 'Chamar no WhatsApp'}
            </a>
          </Reveal>
        </div>
        <div className="cta-x__visual">
          <VehiclePhoto
            vehicle={vehicle ?? { category: 'picape', color: 'Laranja', images: [] }}
            tone="dark"
            className="cta-x__media"
            parallax
            width={1000}
          />
        </div>
      </div>
    </section>
  )
}
