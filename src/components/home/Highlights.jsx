import CountUp from '../motion/CountUp.jsx'
import Reveal from '../motion/Reveal.jsx'
import './Highlights.css'

export default function Highlights({ items }) {
  return (
    <section className="highlights" aria-label="Números da loja">
      <ul className="container highlights__list">
        {items.map((item, i) => (
          <Reveal as="li" key={item._key ?? i} className="highlights__item" delay={i * 0.08}>
            <CountUp className="highlights__value display" text={item.value} />
            <p className="highlights__label">{item.label}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
