import VehiclePhoto from './VehiclePhoto.jsx'
import Reveal from '../motion/Reveal.jsx'
import { Link } from '../../lib/router.jsx'
import { useNegotiation } from '../../context/NegotiationContext.jsx'
import { formatKm, priceLabel, brl, vehicleTitle } from '../../lib/negotiation.js'
import './VehicleCard.css'

/**
 * Card editorial: foto limpa (sem selos), metadados discretos,
 * ficha em grade com traços finos e preço em tabular-nums.
 */
export default function VehicleCard({ vehicle, delay = 0 }) {
  const { chooseVehicle, vehicleSlug } = useNegotiation()
  const href = `/estoque/${vehicle.slug}`
  const title = vehicleTitle(vehicle)
  const inDeal = vehicleSlug === vehicle.slug
  const sold = vehicle.status === 'vendido'
  const reserved = vehicle.status === 'reservado'
  const promo = vehicle.promoPrice && !vehicle.sobConsulta

  let flag = null
  if (sold) flag = { cls: '', label: 'Vendido' }
  else if (inDeal) flag = { cls: 'is-deal', label: '✓ Na sua negociação' }
  else if (reserved) flag = { cls: 'is-reserved', label: 'Reservado' }
  else if (vehicle.acceptsTrade) flag = { cls: 'is-trade', label: 'Aceita troca' }

  return (
    <Reveal as="article" className={`v-card ${sold ? 'is-sold' : ''}`} delay={delay}>
      <Link to={href} className="v-card__media" tabIndex={-1} aria-hidden="true">
        <VehiclePhoto vehicle={vehicle} className="v-card__photo" width={900} />
      </Link>

      <div className="v-card__meta meta">
        <span>{vehicle.brand}</span>
        {flag && <span className={`v-card__flag ${flag.cls}`}>{flag.label}</span>}
      </div>

      <h3 className="v-card__title display">
        <Link to={href}>
          {vehicle.model} <span className="v-card__version">{vehicle.version}</span>
        </Link>
      </h3>

      <dl className="v-card__specs" aria-label="Ficha resumida">
        <div>
          <dt className="meta">Ano</dt>
          <dd className="num">
            {vehicle.yearFab}/{vehicle.yearModel}
          </dd>
        </div>
        <div>
          <dt className="meta">Km</dt>
          <dd className="num">{formatKm(vehicle.km).replace(/\s?km$/i, '')}</dd>
        </div>
        <div>
          <dt className="meta">Câmbio</dt>
          <dd>{vehicle.transmission}</dd>
        </div>
      </dl>

      <div className="v-card__foot">
        <p className="v-card__price">
          {promo && <s className="num">{brl(vehicle.price)}</s>}
          <strong className="num">{priceLabel(vehicle)}</strong>
        </p>
        {!sold && (
          <button
            type="button"
            className={`v-card__deal ${inDeal ? 'is-on' : ''}`}
            onClick={() => chooseVehicle(vehicle.slug, title, { go: inDeal })}
            aria-label={inDeal ? `Ver a conta da ${title}` : `Negociar ${title}`}
          >
            {inDeal ? 'Ver conta →' : 'Negociar →'}
          </button>
        )}
      </div>
    </Reveal>
  )
}
