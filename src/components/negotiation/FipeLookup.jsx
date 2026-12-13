import { useEffect, useId, useState } from 'react'
import { fipeBrands, fipeModels, fipePrice, fipeYears } from '../../lib/fipe.js'
import { brl, fipeRange } from '../../lib/negotiation.js'

const TYPES = [
  { value: 'carros', label: 'Carro' },
  { value: 'motos', label: 'Moto' },
  { value: 'caminhoes', label: 'Caminhão' },
]

/** Carrega uma lista da API e controla loading/erro, cancelando pedidos antigos. */
function useList(loader, deps, enabled) {
  const [state, setState] = useState({ list: [], loading: false, error: false })
  useEffect(() => {
    if (!enabled) {
      setState({ list: [], loading: false, error: false })
      return
    }
    const ctrl = new AbortController()
    setState((s) => ({ ...s, loading: true, error: false }))
    loader(ctrl.signal)
      .then((list) => setState({ list, loading: false, error: false }))
      .catch(() => !ctrl.signal.aborted && setState({ list: [], loading: false, error: true }))
    return () => ctrl.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return state
}

/**
 * Seleção do veículo do cliente pela tabela FIPE: tipo → marca → modelo → ano.
 * Ao escolher o ano, busca o valor FIPE e mostra a faixa de troca (ex.: 75%–85%).
 * Se a API falhar ou o modelo não existir, o cliente preenche à mão.
 */
export default function FipeLookup({ trade, onChange, tradeConfig, rangeLabel = 'Referência na troca' }) {
  const id = useId()
  const ids = trade.fipeIds ?? {}
  const [manual, setManual] = useState(Boolean(trade.brand && !trade.fipe))
  const [price, setPrice] = useState({ loading: false, error: false })

  const brands = useList((s) => fipeBrands(trade.type, s), [trade.type, manual], !manual)
  const models = useList((s) => fipeModels(trade.type, ids.brand, s), [trade.type, ids.brand, manual], !manual && Boolean(ids.brand))
  const years = useList((s) => fipeYears(trade.type, ids.brand, ids.model, s), [trade.type, ids.brand, ids.model, manual], !manual && Boolean(ids.model))
  const apiDown = brands.error || models.error || years.error

  const setType = (type) => onChange({ type, fipeIds: null, fipe: null, brand: '', model: '', year: '' })

  const pickBrand = (e) => {
    const opt = brands.list.find((b) => b.codigo === e.target.value)
    onChange({ fipeIds: { brand: e.target.value }, fipe: null, brand: opt?.nome ?? '', model: '', year: '' })
  }
  const pickModel = (e) => {
    const code = Number(e.target.value) || e.target.value
    const opt = models.list.find((m) => String(m.codigo) === String(e.target.value))
    onChange({ fipeIds: { ...ids, model: code, year: null }, fipe: null, model: opt?.nome ?? '', year: '' })
  }
  const pickYear = async (e) => {
    const year = e.target.value
    const opt = years.list.find((y) => y.codigo === year)
    onChange({ fipeIds: { ...ids, year }, year: opt?.nome ?? '', fipe: null })
    if (!year) return
    setPrice({ loading: true, error: false })
    try {
      const fipe = await fipePrice(trade.type, ids.brand, ids.model, year)
      onChange({ fipeIds: { ...ids, year }, year: fipe.year, fipe })
      setPrice({ loading: false, error: false })
    } catch {
      setPrice({ loading: false, error: true })
    }
  }

  const range = trade.fipe?.value ? fipeRange(trade.fipe.value, tradeConfig) : null

  return (
    <div className="fipe">
      <fieldset className="field fipe__types">
        <legend className="field__label">Tipo</legend>
        <div className="options">
          {TYPES.map((t) => (
            <label key={t.value} className="option">
              <input type="radio" name={`${id}-type`} checked={trade.type === t.value} onChange={() => setType(t.value)} />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>

      {!manual ? (
        <div className="fipe__selects">
          <div className="field">
            <label htmlFor={`${id}-brand`}>Marca</label>
            <select id={`${id}-brand`} className="select" value={ids.brand ?? ''} onChange={pickBrand} disabled={brands.loading}>
              <option value="">{brands.loading ? 'Carregando…' : 'Selecione'}</option>
              {brands.list.map((b) => (
                <option key={b.codigo} value={b.codigo}>
                  {b.nome}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor={`${id}-model`}>Modelo</label>
            <select id={`${id}-model`} className="select" value={ids.model ?? ''} onChange={pickModel} disabled={!ids.brand || models.loading}>
              <option value="">{models.loading ? 'Carregando…' : 'Selecione'}</option>
              {models.list.map((m) => (
                <option key={m.codigo} value={m.codigo}>
                  {m.nome}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor={`${id}-year`}>Ano</label>
            <select id={`${id}-year`} className="select" value={ids.year ?? ''} onChange={pickYear} disabled={!ids.model || years.loading}>
              <option value="">{years.loading ? 'Carregando…' : 'Selecione'}</option>
              {years.list.map((y) => (
                <option key={y.codigo} value={y.codigo}>
                  {y.nome.replace('32000', '0 km')}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        <div className="fipe__selects">
          <div className="field">
            <label htmlFor={`${id}-mbrand`}>Marca</label>
            <input id={`${id}-mbrand`} className="input" value={trade.brand} maxLength={60} onChange={(e) => onChange({ brand: e.target.value })} placeholder="Ex.: Volkswagen" />
          </div>
          <div className="field">
            <label htmlFor={`${id}-mmodel`}>Modelo e versão</label>
            <input id={`${id}-mmodel`} className="input" value={trade.model} maxLength={120} onChange={(e) => onChange({ model: e.target.value })} placeholder="Ex.: Gol 1.0 MPI" />
          </div>
          <div className="field">
            <label htmlFor={`${id}-myear`}>Ano</label>
            <input id={`${id}-myear`} className="input" value={trade.year} maxLength={9} inputMode="numeric" onChange={(e) => onChange({ year: e.target.value })} placeholder="Ex.: 2014" />
          </div>
        </div>
      )}

      {apiDown && !manual && (
        <p className="fipe__warn" role="alert">
          A consulta da FIPE não respondeu agora. Você pode preencher à mão.
        </p>
      )}
      <button
        type="button"
        className="fipe__switch"
        onClick={() => {
          setManual((m) => !m)
          onChange({ fipe: null, fipeIds: null })
        }}
      >
        {manual ? 'Buscar pela tabela FIPE' : 'Não encontrou? Preencher à mão'}
      </button>

      {price.loading && <p className="fipe__status">Consultando a FIPE…</p>}
      {price.error && <p className="fipe__warn">Não conseguimos o valor FIPE deste ano. Informe quanto você espera.</p>}
      {trade.fipe?.value && (
        <div className="fipe__result">
          <div>
            <span>Tabela FIPE · {trade.fipe.month}</span>
            <strong className="num">{brl(trade.fipe.value)}</strong>
            <small>{trade.fipe.label}</small>
          </div>
          {range && tradeConfig.showFipeRange && (
            <div className="fipe__range">
              <span>
                {rangeLabel} ({Math.round(tradeConfig.fipeMinPct * 100)}% a {Math.round(tradeConfig.fipeMaxPct * 100)}% da FIPE)
              </span>
              <strong className="num">
                {brl(range.min)} a {brl(range.max)}
              </strong>
              <small>{tradeConfig.disclaimer}</small>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
