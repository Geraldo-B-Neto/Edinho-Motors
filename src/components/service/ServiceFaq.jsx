import { useId, useState } from 'react'
import SplitText from '../motion/SplitText.jsx'
import Reveal from '../motion/Reveal.jsx'
import './ServiceFaq.css'

export default function ServiceFaq({ items, title = 'Antes de negociar' }) {
  const [open, setOpen] = useState(0)
  const id = useId()
  if (!items?.length) return null

  return (
    <section id="faq" className="s-faq section" aria-labelledby="faq-title">
      <div className="container s-faq__layout">
        <header className="sec-head">
          <Reveal as="p" className="eyebrow" variant="fade">
            Dúvidas frequentes
          </Reveal>
          <SplitText as="h2" id="faq-title" className="sec-head__title display" text={title} />
        </header>

        <ul className="s-faq__list">
          {items.map((item, i) => {
            const isOpen = open === i
            return (
              <Reveal as="li" key={item._key ?? i} className={`s-faq__item ${isOpen ? 'is-open' : ''}`} delay={i * 0.06}>
                <h3>
                  <button
                    type="button"
                    className="s-faq__q"
                    id={`${id}-q${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`${id}-a${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span>{item.question}</span>
                    <span className="s-faq__icon" aria-hidden="true" />
                  </button>
                </h3>
                <div className="s-faq__a" id={`${id}-a${i}`} role="region" aria-labelledby={`${id}-q${i}`}>
                  <div>
                    <p>{item.answer}</p>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
