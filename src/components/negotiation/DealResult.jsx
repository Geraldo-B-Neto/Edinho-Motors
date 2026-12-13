import { brl } from '../../lib/negotiation.js'
import './Negotiation.css'

const range = (min, max) => (min === max ? brl(min) : `${brl(min)} a ${brl(max)}`)

/**
 * A conta da catira, linha a linha, e o resultado em destaque:
 * "Você paga" (laranja) ou "Você recebe" (verde).
 */
export default function DealResult({ price, priceLabel, trade, down, deal, disclaimer, compact = false, tone = 'light' }) {
  const hasTrade = Boolean(trade)
  const tradeKnown = hasTrade && trade.min != null

  let result
  if (price == null) {
    result = { cls: 'is-pending', label: 'Valor sob consulta', value: 'Fale com um vendedor' }
  } else if (deal.pending) {
    result = { cls: 'is-pending', label: 'Falta o valor do seu carro', value: 'Informe a FIPE ou quanto espera' }
  } else if (deal.direction === 'recebe') {
    result = { cls: 'is-receive', label: 'Você recebe de volta', value: range(-deal.high, -deal.low) }
  } else if (deal.direction === 'zero') {
    result = { cls: 'is-zero', label: 'Troca elas por elas', value: 'Sem volta' }
  } else if (deal.direction === 'misto') {
    result = {
      cls: 'is-mixed',
      label: 'Volta perto do zero',
      value: `de receber ${brl(-deal.low)} a pagar ${brl(deal.high)}`,
    }
  } else {
    result = { cls: 'is-pay', label: hasTrade ? 'Você paga de volta' : 'Você paga', value: range(deal.low, deal.high) }
  }

  return (
    <div className={`deal deal--${tone} ${compact ? 'deal--compact' : ''}`} aria-live="polite">
      <dl className="deal__lines">
        <div>
          <dt>Carro desejado</dt>
          <dd className="num">{priceLabel ?? brl(price)}</dd>
        </div>
        {hasTrade && (
          <div>
            <dt>
              Seu carro na troca
              {trade.source === 'fipe' && <small> (faixa FIPE)</small>}
              {trade.debt > 0 && <small> já sem o saldo devedor de {brl(trade.debt)}</small>}
            </dt>
            <dd className="num">{tradeKnown ? `− ${range(trade.min, trade.max)}` : '—'}</dd>
          </div>
        )}
        {down > 0 && (
          <div>
            <dt>Entrada</dt>
            <dd className="num">− {brl(down)}</dd>
          </div>
        )}
      </dl>
      <div className={`deal__result ${result.cls}`}>
        <span className="deal__label">{result.label}</span>
        <strong className="deal__value num">{result.value}</strong>
      </div>
      {disclaimer && <p className="deal__note">{disclaimer}</p>}
    </div>
  )
}
