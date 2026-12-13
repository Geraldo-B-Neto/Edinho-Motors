/** Selos do veículo: status, troca, procedência. `max` limita a quantidade no card. */
export function vehicleBadges(v) {
  const list = []
  if (v.status === 'reservado') list.push({ key: 'res', label: 'Reservado', cls: 'badge--reserved' })
  if (v.status === 'vendido') list.push({ key: 'sold', label: 'Vendido', cls: 'badge--sold' })
  if (v.promoPrice && !v.sobConsulta) list.push({ key: 'promo', label: 'Baixou o preço', cls: 'badge--trade' })
  if (v.acceptsTrade) list.push({ key: 'troca', label: 'Aceita troca', cls: '' })
  if (v.singleOwner) list.push({ key: 'dono', label: 'Único dono', cls: 'badge--ok' })
  if (v.inspectionOk) list.push({ key: 'laudo', label: 'Laudo aprovado', cls: 'badge--ok' })
  if (v.ipvaPaid) list.push({ key: 'ipva', label: `IPVA ${new Date().getFullYear()} pago`, cls: 'badge--ok' })
  if (v.dealerServiced) list.push({ key: 'rev', label: 'Revisões na rede', cls: 'badge--ok' })
  if (v.spareKey) list.push({ key: 'chave', label: 'Manual e chave reserva', cls: 'badge--ok' })
  return list
}

export default function VehicleBadges({ vehicle, max = Infinity, className = '' }) {
  const list = vehicleBadges(vehicle).slice(0, max)
  if (!list.length) return null
  return (
    <ul className={`v-badges ${className}`.trim()}>
      {list.map((b) => (
        <li key={b.key} className={`badge ${b.cls}`.trim()}>
          {b.label}
        </li>
      ))}
    </ul>
  )
}
