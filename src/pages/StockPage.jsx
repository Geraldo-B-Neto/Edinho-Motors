import { useEffect, useMemo, useState } from 'react'
import VehicleCard from '../components/vehicle/VehicleCard.jsx'
import CtaBanner from '../components/CtaBanner.jsx'
import SplitText from '../components/motion/SplitText.jsx'
import Reveal from '../components/motion/Reveal.jsx'
import Icon from '../components/Icon.jsx'
import { Link, useRouter } from '../lib/router.jsx'
import { brl, effectivePrice } from '../lib/negotiation.js'
import '../components/vehicle/VehicleCard.css'
import './StockPage.css'

const SORTS = {
  recentes: { label: 'Mais recentes', fn: (a, b) => String(b.addedAt).localeCompare(String(a.addedAt)) },
  'menor-preco': { label: 'Menor preço', fn: (a, b) => (effectivePrice(a) ?? Infinity) - (effectivePrice(b) ?? Infinity) },
  'maior-preco': { label: 'Maior preço', fn: (a, b) => (effectivePrice(b) ?? 0) - (effectivePrice(a) ?? 0) },
  ano: { label: 'Mais novos', fn: (a, b) => b.yearModel - a.yearModel },
  km: { label: 'Menos rodados', fn: (a, b) => a.km - b.km },
}
const PRICE_CAPS = [30000, 60000, 90000, 120000, 160000, 250000]
const KM_CAPS = [30000, 60000, 100000, 150000]

const norm = (t) =>
  String(t ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

export default function StockPage({ content }) {
  const { vehicles, categories, settings } = content
  const { search, replaceSearch } = useRouter()
  const params = useMemo(() => Object.fromEntries(new URLSearchParams(search)), [search])
  const [text, setText] = useState(params.busca ?? '')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    document.title = `Estoque | ${settings.siteName}`
  }, [settings.siteName])

  const set = (patch) => replaceSearch({ ...params, ...patch })

  // busca com atraso para não reescrever a URL a cada tecla
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.busca ?? '') !== text) set({ busca: text })
    }, 250)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  const stock = vehicles.filter((v) => v.status !== 'vendido')
  const unique = (key) => [...new Set(stock.map((v) => v[key]).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), 'pt-BR'))
  const brands = unique('brand')
  const transmissions = unique('transmission')
  const fuels = unique('fuel')
  const years = [...new Set(stock.map((v) => v.yearModel))].sort((a, b) => b - a)

  const results = useMemo(() => {
    const q = norm(params.busca)
    const list = stock.filter((v) => {
      if (q && !norm(`${v.brand} ${v.model} ${v.version} ${v.yearModel} ${v.color}`).includes(q)) return false
      if (params.categoria && v.category !== params.categoria) return false
      if (params.marca && v.brand !== params.marca) return false
      if (params.ate && (effectivePrice(v) ?? Infinity) > Number(params.ate)) return false
      if (params.ano && v.yearModel < Number(params.ano)) return false
      if (params.km && v.km > Number(params.km)) return false
      if (params.cambio && v.transmission !== params.cambio) return false
      if (params.combustivel && v.fuel !== params.combustivel) return false
      if (params.troca && !v.acceptsTrade) return false
      return true
    })
    return list.sort((SORTS[params.ordem] ?? SORTS.recentes).fn)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, vehicles])

  const active = ['categoria', 'marca', 'ate', 'ano', 'km', 'cambio', 'combustivel', 'troca', 'busca'].filter((k) => params[k])
  const clearAll = () => {
    setText('')
    replaceSearch({ ordem: params.ordem })
  }

  const select = (key, label, options, format = (o) => o) => (
    <div className="field">
      <label htmlFor={`f-${key}`}>{label}</label>
      <select id={`f-${key}`} className="select" value={params[key] ?? ''} onChange={(e) => set({ [key]: e.target.value })}>
        <option value="">Todos</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {format(o)}
          </option>
        ))}
      </select>
    </div>
  )

  return (
    <>
      <section className="stock section" aria-labelledby="stock-title">
        <div className="container">
          <Reveal as="nav" className="crumbs" aria-label="Você está em" variant="fade">
            <ol>
              <li>
                <Link to="/">Início</Link>
              </li>
              <li aria-current="page">Estoque</li>
            </ol>
          </Reveal>

          <header className="stock__head">
            <SplitText as="h1" id="stock-title" className="stock__title display" text="Estoque" mode="chars" />
            <Reveal as="p" className="stock__intro" delay={0.2}>
              {stock.length} veículos prontos para negociar. Quase todos aceitam o seu na troca.
            </Reveal>
          </header>

          <div className="stock__chips" role="group" aria-label="Tipo de veículo">
            <button type="button" className="chip" aria-pressed={!params.categoria} onClick={() => set({ categoria: '' })}>
              Todos <span className="chip__count">{stock.length}</span>
            </button>
            {categories.map((c) => (
              <button
                type="button"
                key={c.slug}
                className="chip"
                aria-pressed={params.categoria === c.slug}
                onClick={() => set({ categoria: params.categoria === c.slug ? '' : c.slug })}
              >
                {c.title} <span className="chip__count">{stock.filter((v) => v.category === c.slug).length}</span>
              </button>
            ))}
          </div>

          <div className="stock__layout">
            <aside className={`stock__filters ${open ? 'is-open' : ''}`} aria-label="Filtros">
              <div className="stock__filters-head">
                <p className="display">Filtros</p>
                <button type="button" className="stock__close" onClick={() => setOpen(false)} aria-label="Fechar filtros">
                  <Icon name="close" />
                </button>
              </div>
              <div className="field">
                <label htmlFor="f-busca">Buscar</label>
                <div className="stock__search">
                  <Icon name="search" />
                  <input
                    id="f-busca"
                    className="input"
                    type="search"
                    placeholder="Modelo, marca, cor…"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                  />
                </div>
              </div>
              {select('marca', 'Marca', brands)}
              {select('ate', 'Preço até', PRICE_CAPS, (p) => brl(Number(p)))}
              {select('ano', 'Ano a partir de', years)}
              {select('km', 'Km até', KM_CAPS, (k) => `${Number(k).toLocaleString('pt-BR')} km`)}
              {select('cambio', 'Câmbio', transmissions)}
              {select('combustivel', 'Combustível', fuels)}
              <label className="stock__toggle">
                <input type="checkbox" checked={Boolean(params.troca)} onChange={(e) => set({ troca: e.target.checked ? '1' : '' })} />
                <span>Só os que aceitam troca</span>
              </label>
              {active.length > 0 && (
                <button type="button" className="btn btn--ghost btn--block" onClick={clearAll}>
                  Limpar filtros ({active.length})
                </button>
              )}
              <button type="button" className="btn btn--dark btn--block stock__apply" onClick={() => setOpen(false)}>
                Ver {results.length} {results.length === 1 ? 'veículo' : 'veículos'}
              </button>
            </aside>

            <div className="stock__results">
              <div className="stock__toolbar">
                <button type="button" className="btn btn--ghost stock__open" onClick={() => setOpen(true)}>
                  <Icon name="filter" /> Filtros {active.length > 0 && `(${active.length})`}
                </button>
                <p className="stock__count" aria-live="polite">
                  {results.length} {results.length === 1 ? 'veículo encontrado' : 'veículos encontrados'}
                </p>
                <label className="stock__sort">
                  <span>Ordenar</span>
                  <select className="select" value={params.ordem ?? 'recentes'} onChange={(e) => set({ ordem: e.target.value })}>
                    {Object.entries(SORTS).map(([k, s]) => (
                      <option key={k} value={k}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {results.length ? (
                <div className="v-grid" key={search}>
                  {results.map((v, i) => (
                    <VehicleCard key={v.slug} vehicle={v} delay={Math.min(i, 6) * 0.05} />
                  ))}
                </div>
              ) : (
                <div className="stock__empty">
                  <p className="display">Nenhum veículo com esses filtros.</p>
                  <p>
                    O estoque gira rápido. Diga o que procura e avisamos quando entrar, ou traga o seu para a gente encontrar
                    na catira.
                  </p>
                  <div className="stock__empty-actions">
                    <button type="button" className="btn btn--dark" onClick={clearAll}>
                      Limpar filtros
                    </button>
                    <Link to="/negociacao" className="btn btn--accent">
                      Encomendar um veículo
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <CtaBanner id="cta-estoque" title="Não achou? A gente busca na catira." settings={settings} />
    </>
  )
}
