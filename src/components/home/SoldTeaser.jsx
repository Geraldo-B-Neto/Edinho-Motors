import Media from '../Media.jsx'
import VehicleArt from '../vehicle/VehicleArt.jsx'
import SplitText from '../motion/SplitText.jsx'
import Reveal from '../motion/Reveal.jsx'
import { Link } from '../../lib/router.jsx'
import { brl } from '../../lib/negotiation.js'
import './SoldTeaser.css'

/** "Vendidos!" na home: galeria de curadoria — o que entrou ao lado do que saiu. */
export default function SoldTeaser({ sold }) {
  const list = [...sold.filter((s) => s.featured), ...sold.filter((s) => !s.featured)].slice(0, 3)
  if (!list.length) return null
  return (
    <section id="vendidos" className="sold-teaser section" aria-labelledby="sold-teaser-title">
      <div className="container">
        <header className="sec-head">
          <Reveal as="p" className="meta" variant="fade">
            03 — Vendidos!
          </Reveal>
          <SplitText as="h2" id="sold-teaser-title" className="sec-head__title display" text="Entrou um, saiu outro. Toda semana." />
          <Reveal delay={0.2}>
            <Link to="/vendidos" className="link-arrow">
              Ver todas as trocas
            </Link>
          </Reveal>
        </header>
        <div className="sold-teaser__grid">
          {list.map((s, i) => {
            const receive = s.direction === 'recebe'
            return (
              <Reveal as="figure" key={s.slug} className="sold-teaser__item" delay={i * 0.08}>
                <Link to={`/vendidos/${s.slug}`} className="sold-teaser__pair" aria-label={`Ver a história: ${s.entered.label} por ${s.left.label}`}>
                  <span className="sold-teaser__shot">
                    <Media image={null} alt="" className="sold-teaser__img" reveal={false} fallback={<VehicleArt category={s.entered.category} color={s.entered.color} />} />
                    <span className="meta">Entrou</span>
                  </span>
                  <span className="sold-teaser__shot">
                    <Media image={s.image} alt="" className="sold-teaser__img" reveal={false} fallback={<VehicleArt category={s.left.category} color={s.left.color} />} />
                    <span className="meta">Saiu</span>
                  </span>
                </Link>
                <figcaption className="sold-teaser__caption">
                  <p className="sold-teaser__swap display">
                    {s.entered.label} <span aria-hidden="true">→</span> {s.left.label}
                  </p>
                  <p className="sold-teaser__facts meta">
                    <span>
                      {receive ? 'Cliente recebeu' : 'Cliente pagou de volta'}{' '}
                      <strong className={`num ${receive ? 'is-receive' : ''}`}>{brl(s.volta)}</strong>
                    </span>
                    <span>
                      {s.days} {s.days === 1 ? 'dia' : 'dias'}
                    </span>
                  </p>
                </figcaption>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
