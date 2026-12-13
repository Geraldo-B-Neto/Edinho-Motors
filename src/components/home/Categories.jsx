import Media from '../Media.jsx'
import VehicleArt from '../vehicle/VehicleArt.jsx'
import SplitText from '../motion/SplitText.jsx'
import Reveal from '../motion/Reveal.jsx'
import { Link } from '../../lib/router.jsx'
import './Categories.css'

const CATEGORY_COLORS = { hatch: 'Vermelho', sedan: 'Prata', suv: 'Azul', picape: 'Branco', minivan: 'Cinza', utilitarios: 'Branco', motos: 'Laranja' }

export default function Categories({ categories, vehicles }) {
  const available = vehicles.filter((v) => v.status !== 'vendido')
  return (
    <section id="categorias" className="cats section" aria-labelledby="cats-title">
      <div className="container">
        <header className="sec-head">
          <Reveal as="p" className="eyebrow" variant="fade">
            Do hatch ao caminhão
          </Reveal>
          <SplitText as="h2" id="cats-title" className="sec-head__title display" text="Catira de tudo que tem roda." />
          <Reveal as="p" className="sec-head__intro" delay={0.2}>
            Carro, moto, picape ou caminhão: entra na troca e sai em outro tipo, se você quiser.
          </Reveal>
        </header>

        <ul className="cats__grid">
          {categories.map((c, i) => {
            const count = available.filter((v) => v.category === c.slug).length
            return (
              <Reveal as="li" key={c.slug} className={`cats__item cats__item--${i + 1}`} delay={i * 0.05}>
                <Link to={`/estoque?categoria=${c.slug}`} className="cats__tile">
                  <Media
                    image={c.image}
                    alt=""
                    className="cats__media"
                    width={700}
                    reveal={false}
                    fallback={<VehicleArt category={c.slug} color={CATEGORY_COLORS[c.slug]} />}
                  />
                  <span className="cats__label">
                    <strong className="display">{c.title}</strong>
                    <small>
                      {count} {count === 1 ? 'veículo' : 'veículos'} · {c.tagline}
                    </small>
                  </span>
                  <span className="cats__arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
