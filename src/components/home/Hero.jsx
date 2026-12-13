import { useMemo, useState } from 'react'
import Media from '../Media.jsx'
import VehicleArt from '../vehicle/VehicleArt.jsx'
import SplitText from '../motion/SplitText.jsx'
import Reveal from '../motion/Reveal.jsx'
import { Link, useRouter } from '../../lib/router.jsx'
import { brl } from '../../lib/negotiation.js'
import './Hero.css'

const PRICE_CAPS = [30000, 60000, 90000, 120000, 160000, 250000]

/** Hero editorial: slogan grande, atalhos com traço fino, foto ampla e busca integrada. */
export default function Hero({ settings, vehicles, categories }) {
  const { navigate } = useRouter()
  const [q, setQ] = useState({ marca: '', categoria: '', ate: '' })
  const brands = useMemo(() => [...new Set(vehicles.map((v) => v.brand))].sort((a, b) => a.localeCompare(b, 'pt-BR')), [vehicles])
  const available = vehicles.filter((v) => v.status !== 'vendido').length
  const city = settings.address?.city && settings.address?.state ? `${settings.address.city}/${settings.address.state}` : ''
  const years = settings.highlights?.[0]?.value

  const search = (e) => {
    e.preventDefault()
    const params = new URLSearchParams(Object.entries(q).filter(([, v]) => v))
    navigate(`/estoque${params.size ? `?${params}` : ''}`)
  }

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container">
        <Reveal className="hero__meta meta" variant="fade">
          <span>{settings.heroEyebrow}</span>
          <span>
            {years ? `${years} anos de mercado` : ''}
            {years && city ? ' · ' : ''}
            {city}
          </span>
        </Reveal>

        <div className="hero__head">
          <SplitText as="h1" id="hero-title" className="hero__title display" text={settings.slogan} stagger={0.04} delay={0.1} />
          <Reveal className="hero__aside" delay={0.4}>
            <p className="hero__lead">{settings.heroLead}</p>
            <ul className="hero__links">
              <li>
                <Link to="/estoque">
                  Ver estoque <span className="num">{available} veículos →</span>
                </Link>
              </li>
              <li>
                <Link to="/negociacao">
                  Avaliar meu carro na troca <span className="num">30 min →</span>
                </Link>
              </li>
            </ul>
          </Reveal>
        </div>

        <div className="hero__visual">
          <Media
            image={settings.heroImage}
            alt=""
            className="hero__media"
            width={2000}
            priority
            parallax
            delay={0.3}
            fallback={<VehicleArt category="suv" color="Cinza" tone="light" />}
          />
          <Reveal as="form" className="hero__search" onSubmit={search} delay={0.6} role="search" aria-label="Buscar no estoque">
            <label className="hero__field">
              <span className="meta">Marca</span>
              <select className="hero__select" value={q.marca} onChange={(e) => setQ({ ...q, marca: e.target.value })}>
                <option value="">Todas as marcas</option>
                {brands.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </label>
            <label className="hero__field">
              <span className="meta">Tipo</span>
              <select className="hero__select" value={q.categoria} onChange={(e) => setQ({ ...q, categoria: e.target.value })}>
                <option value="">Todos os tipos</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="hero__field">
              <span className="meta">Preço até</span>
              <select className="hero__select" value={q.ate} onChange={(e) => setQ({ ...q, ate: e.target.value })}>
                <option value="">Qualquer valor</option>
                {PRICE_CAPS.map((p) => (
                  <option key={p} value={p}>
                    {brl(p)}
                  </option>
                ))}
              </select>
            </label>
            <div className="hero__submit">
              <button type="submit" className="btn btn--dark btn--block">
                Buscar no estoque
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
