import { useId, useState } from 'react'
import MoneyInput from './MoneyInput.jsx'
import { brl, installment } from '../../lib/negotiation.js'

/** Simulador de financiamento (tabela Price) com taxa e prazos do config/CMS. */
export default function FinancingSim({ amount, financing, defaultDown, onChange }) {
  const id = useId()
  const [down, setDown] = useState(defaultDown ?? Math.round((amount * financing.minDownPct) / 1000) * 1000)
  const [term, setTerm] = useState(financing.defaultTerm)

  const financed = Math.max(0, amount - (down ?? 0))
  const parcel = installment(financed, financing.monthlyRate, term)
  const lowDown = (down ?? 0) < amount * financing.minDownPct

  const update = (patch) => {
    const next = { down, term, ...patch }
    if ('down' in patch) setDown(patch.down)
    if ('term' in patch) setTerm(patch.term)
    onChange?.(next)
  }

  return (
    <div className="fin">
      <div className="field">
        <label htmlFor={`${id}-down`}>Entrada</label>
        <MoneyInput id={`${id}-down`} value={down} onChange={(v) => update({ down: v })} />
        {lowDown && (
          <span className="field__hint">
            Entrada sugerida: a partir de {Math.round(financing.minDownPct * 100)}% ({brl(amount * financing.minDownPct)}).
          </span>
        )}
      </div>
      <fieldset className="field fin__terms">
        <legend className="field__label">Prazo</legend>
        <div className="options">
          {financing.terms.map((t) => (
            <label key={t} className="option">
              <input type="radio" name={`${id}-term`} checked={term === t} onChange={() => update({ term: t })} />
              {t}x
            </label>
          ))}
        </div>
      </fieldset>
      <div className="fin__result" aria-live="polite">
        <span>
          {term}x de <small>(financiando {brl(financed)})</small>
        </span>
        <strong className="num">{financed > 0 ? brl(parcel, { cents: true }) : 'Sem parcelas'}</strong>
      </div>
      <p className="deal__note">
        Taxa de referência {(financing.monthlyRate * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% a.m.{' '}
        {financing.disclaimer}
      </p>
    </div>
  )
}
