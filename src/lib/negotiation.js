/*
 * Regras de negócio da catira (troca) e formatação de valores.
 * Funções puras: fáceis de testar e de reaproveitar no painel/backend.
 */

/** R$ 45.900 (sem centavos por padrão). */
export function brl(value, { cents = false } = {}) {
  if (value == null || Number.isNaN(value)) return '—'
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  })
}

export const formatKm = (km) => `${Number(km).toLocaleString('pt-BR')} km`

/** "45.900" → 45900 (só reais inteiros). */
export function parseMoney(text) {
  const digits = String(text ?? '').replace(/\D/g, '')
  return digits ? Math.min(Number(digits), 99_999_999) : 0
}

/** Máscara de digitação: 45900 → "45.900". */
export function maskMoney(text) {
  const value = parseMoney(text)
  return value ? value.toLocaleString('pt-BR') : ''
}

/** "R$ 45.123,00" (formato da API FIPE) → 45123 */
export function parseFipeValue(text) {
  const clean = String(text ?? '').replace(/[^\d,]/g, '').replace(',', '.')
  return clean ? Math.round(Number(clean)) : null
}

const roundTo = (value, step = 100) => Math.round(value / step) * step

/** Faixa de referência sobre a FIPE (ex.: 75%–85%), arredondada de R$ 100 em R$ 100. */
export function fipeRange(fipeValue, { fipeMinPct, fipeMaxPct }) {
  if (!fipeValue) return null
  return { min: roundTo(fipeValue * fipeMinPct), max: roundTo(fipeValue * fipeMaxPct) }
}

/**
 * Valor de troca considerado no cálculo, como faixa { min, max }:
 * - se o cliente informou quanto espera, usa esse valor (min = max);
 * - senão, usa a faixa de referência da FIPE;
 * - o saldo devedor de um carro financiado é descontado.
 */
export function tradeEstimate(trade, tradeConfig) {
  if (!trade) return null
  const debt = trade.financed ? trade.debt || 0 : 0
  let base = null
  if (trade.expected) base = { min: trade.expected, max: trade.expected, source: 'cliente' }
  else if (trade.fipe?.value && tradeConfig.showFipeRange) {
    base = { ...fipeRange(trade.fipe.value, tradeConfig), source: 'fipe' }
  }
  if (!base) return { min: null, max: null, debt, source: null }
  return { min: base.min - debt, max: base.max - debt, debt, source: base.source }
}

/**
 * A volta da negociação.
 *   saldo = preço do carro desejado − valor da troca − entrada
 * saldo > 0 → o cliente paga; saldo < 0 → o cliente RECEBE (trocou por um mais barato).
 * Com a troca em faixa, a volta também é uma faixa (low/high).
 */
export function computeDeal({ price, trade, down = 0 }) {
  const tradeMin = trade?.min ?? 0
  const tradeMax = trade?.max ?? 0
  const price0 = price ?? 0
  // pior caso para o cliente: troca no mínimo; melhor: troca no máximo
  const high = price0 - tradeMin - down
  const low = price0 - tradeMax - down
  const direction = low > 0 ? 'paga' : high < 0 ? 'recebe' : low === 0 && high === 0 ? 'zero' : 'misto'
  return {
    low,
    high,
    isRange: low !== high,
    direction,
    pending: Boolean(trade) && trade.min == null, // troca ainda sem valor
  }
}

/** Parcela pela tabela Price. */
export function installment(principal, monthlyRate, months) {
  if (principal <= 0 || months <= 0) return 0
  if (!monthlyRate) return principal / months
  return (principal * monthlyRate) / (1 - (1 + monthlyRate) ** -months)
}

/**
 * Veículos parecidos, em ordem de prioridade:
 *   1. mesma categoria e preço dentro da faixa (±20%)
 *   2. outra categoria, mas na mesma faixa de preço
 *   3. mesma categoria, fora da faixa
 * Dentro de cada grupo, o preço mais próximo vem primeiro.
 */
export function similarVehicles(vehicle, list, range = 0.2, limit = 4) {
  if (!vehicle) return []
  const price = vehicle.price ?? 0
  const dist = (v) => Math.abs((v.price ?? 0) - price)
  const within = (v) => dist(v) <= price * range
  const same = (v) => v.category === vehicle.category
  const pool = list.filter((v) => v.slug !== vehicle.slug && v.status !== 'vendido')
  const tiers = [
    pool.filter((v) => same(v) && within(v)),
    pool.filter((v) => !same(v) && within(v)),
    pool.filter((v) => same(v) && !within(v)),
  ]
  return tiers.flatMap((t) => t.sort((a, b) => dist(a) - dist(b))).slice(0, limit)
}

/** Título curto do veículo: "Jeep Compass Longitude 2021". */
export const vehicleTitle = (v) => (v ? `${v.brand} ${v.model} ${v.yearModel}` : '')

/** Preço visível ou "Consulte". */
export function priceLabel(v) {
  if (!v) return ''
  if (v.sobConsulta || !v.price) return 'Consulte'
  return brl(v.promoPrice || v.price)
}

/** Preço efetivo para cálculos (promoção tem prioridade). Null quando "sob consulta". */
export const effectivePrice = (v) => (v && !v.sobConsulta ? v.promoPrice || v.price || null : null)
