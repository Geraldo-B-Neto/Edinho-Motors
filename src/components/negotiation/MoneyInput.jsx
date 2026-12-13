import { maskMoney, parseMoney } from '../../lib/negotiation.js'

/** Campo em reais com máscara ("R$ 45.900"). value/onChange trabalham com número (ou null). */
export default function MoneyInput({ value, onChange, id, placeholder = '0', ...rest }) {
  return (
    <div className="money">
      <span aria-hidden="true">R$</span>
      <input
        id={id}
        className="input"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={value ? maskMoney(String(value)) : ''}
        onChange={(e) => {
          const n = parseMoney(e.target.value)
          onChange(n || null)
        }}
        {...rest}
      />
    </div>
  )
}
