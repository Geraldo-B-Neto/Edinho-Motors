import { siteConfig } from '../config/site.js'
import { parseFipeValue } from './negotiation.js'

/*
 * Consulta à tabela FIPE (API pública Parallelum).
 * tipo: 'carros' | 'motos' | 'caminhoes'. Respostas ficam em cache na sessão.
 */
const cache = new Map()

async function get(path, signal) {
  if (cache.has(path)) return cache.get(path)
  const res = await fetch(`${siteConfig.fipeApiBase}${path}`, { signal })
  if (!res.ok) throw new Error(`FIPE ${res.status}`)
  const data = await res.json()
  cache.set(path, data)
  return data
}

const byName = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR')

export const fipeBrands = (tipo, signal) => get(`/${tipo}/marcas`, signal).then((list) => [...list].sort(byName))

export const fipeModels = (tipo, brand, signal) =>
  get(`/${tipo}/marcas/${brand}/modelos`, signal).then((d) => [...d.modelos].sort(byName))

export const fipeYears = (tipo, brand, model, signal) => get(`/${tipo}/marcas/${brand}/modelos/${model}/anos`, signal)

export async function fipePrice(tipo, brand, model, year, signal) {
  const d = await get(`/${tipo}/marcas/${brand}/modelos/${model}/anos/${year}`, signal)
  return {
    value: parseFipeValue(d.Valor),
    label: `${d.Marca} ${d.Modelo} ${d.AnoModelo === 32000 ? '0 km' : d.AnoModelo}`,
    brand: d.Marca,
    model: d.Modelo,
    year: d.AnoModelo === 32000 ? '0 km' : String(d.AnoModelo),
    fuel: d.Combustivel,
    code: d.CodigoFipe,
    month: d.MesReferencia?.trim(),
  }
}

/** Tipo da FIPE a partir da categoria do site. */
export const fipeTypeOf = (category) => (category === 'motos' ? 'motos' : category === 'utilitarios' ? 'caminhoes' : 'carros')
