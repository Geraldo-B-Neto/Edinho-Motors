import Media from '../Media.jsx'
import VehicleArt from './VehicleArt.jsx'
import { vehicleTitle } from '../../lib/negotiation.js'

/** Foto do veículo; sem foto, a ilustração da carroceria na cor dele. */
export default function VehiclePhoto({ vehicle, index = 0, tone, ...rest }) {
  const image = vehicle?.images?.[index] ?? null
  return (
    <Media
      image={image}
      alt={vehicleTitle(vehicle)}
      fallback={<VehicleArt category={vehicle?.category} color={vehicle?.color} tone={tone} />}
      {...rest}
    />
  )
}
