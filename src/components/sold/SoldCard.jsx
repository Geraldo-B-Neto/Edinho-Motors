import VehicleArt from '../vehicle/VehicleArt.jsx'
import Media from '../Media.jsx'
import Reveal from '../motion/Reveal.jsx'
import Stars from '../Stars.jsx'
import { Link } from '../../lib/router.jsx'
import { brl } from '../../lib/negotiation.js'
import './SoldCard.css'

/** Card de "Vendidos!": o que entrou → o que saiu, a volta e o depoimento. */
export default function SoldCard({ story, delay = 0, tone = 'dark' }) {
  const receive = story.direction === 'recebe'
  return (
    <Reveal as="article" className={`sold-card sold-card--${tone}`} delay={delay}>
      <div className="sold-card__swap">
        <figure>
          <Media
            image={null}
            alt=""
            className="sold-card__art"
            reveal={false}
            fallback={<VehicleArt category={story.entered.category} color={story.entered.color} tone={tone} />}
          />
          <figcaption>
            <small>Entrou</small>
            {story.entered.label}
          </figcaption>
        </figure>
        <span className="sold-card__arrow" aria-hidden="true">
          →
        </span>
        <figure>
          <Media
            image={story.image}
            alt=""
            className="sold-card__art"
            reveal={false}
            fallback={<VehicleArt category={story.left.category} color={story.left.color} tone={tone} />}
          />
          <figcaption>
            <small>Saiu</small>
            {story.left.label}
          </figcaption>
        </figure>
      </div>

      <p className={`sold-card__volta ${receive ? 'is-receive' : ''}`}>
        <span>{receive ? 'Cliente recebeu' : 'Cliente pagou'} de volta</span>
        <strong className="num">{brl(story.volta)}</strong>
      </p>

      <blockquote className="sold-card__quote">“{story.quote}”</blockquote>
      <div className="sold-card__foot">
        <span>
          <strong>{story.client}</strong> · fechado em {story.days} {story.days === 1 ? 'dia' : 'dias'}
        </span>
        <Stars value={story.rating} />
      </div>
      <Link to={`/vendidos/${story.slug}`} className="sold-card__link">
        <span className="visually-hidden">Ver a história: {story.entered.label} por {story.left.label}</span>
      </Link>
    </Reveal>
  )
}
