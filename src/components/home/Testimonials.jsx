import Reveal from '../motion/Reveal.jsx'
import './Testimonials.css'

/** Depoimentos: um em destaque, editorial, e os demais em lista com traços finos. */
export default function Testimonials({ testimonials }) {
  if (!testimonials?.length) return null
  const avg = testimonials.reduce((s, t) => s + (t.rating ?? 5), 0) / testimonials.length
  const [main, ...rest] = [...testimonials.slice(1, 2), ...testimonials.filter((_, i) => i !== 1)]

  return (
    <section id="depoimentos" className="testi section" aria-labelledby="testi-title">
      <div className="container testi__grid">
        <div className="testi__main">
          <Reveal as="p" className="meta" variant="fade">
            06 — Quem negociou · nota {avg.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} em {testimonials.length} avaliações
          </Reveal>
          <h2 id="testi-title" className="visually-hidden">
            Depoimentos
          </h2>
          <Reveal as="blockquote" className="testi__quote" delay={0.1}>
            “{main.text}”
          </Reveal>
          <Reveal as="p" className="testi__author" delay={0.2}>
            {main.name} <span>· {main.context}</span>
          </Reveal>
        </div>
        <ul className="testi__list">
          {rest.map((t, i) => (
            <Reveal as="li" key={t._id ?? i} delay={0.1 + i * 0.06}>
              <p>“{t.text}”</p>
              <p className="testi__who">
                {t.name} · {t.context}
              </p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
