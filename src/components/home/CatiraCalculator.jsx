import { useMemo, useState } from 'react'
import SplitText from '../motion/SplitText.jsx'
import Reveal from '../motion/Reveal.jsx'
import MoneyInput from '../negotiation/MoneyInput.jsx'
import DealResult from '../negotiation/DealResult.jsx'
import { useNegotiation } from '../../context/NegotiationContext.jsx'
import { whatsappLink } from '../../config/site.js'
import { computeDeal, effectivePrice, priceLabel, vehicleTitle } from '../../lib/negotiation.js'
import './CatiraCalculator.css'

/** "Minha negociação" na home: painel tipo extrato com a conta da volta. */
export default function CatiraCalculator({ vehicles, settings }) {
  const options = useMemo(() => vehicles.filter((v) => v.status === 'disponivel' && effectivePrice(v)), [vehicles])
  const [slug, setSlug] = useState(() => options.find((v) => v.featured)?.slug ?? options[0]?.slug ?? '')
  const [value, setValue] = useState(45000)
  const { chooseVehicle, setHasTrade, updateTrade } = useNegotiation()

  const vehicle = options.find((v) => v.slug === slug)
  const price = effectivePrice(vehicle)
  const trade = value ? { min: value, max: value, debt: 0, source: 'cliente' } : { min: null, max: null, debt: 0 }
  const deal = computeDeal({ price, trade })
  const catira = settings.catchphrases?.catira ?? 'Chama que dá catira, bb.'

  const continueDeal = () => {
    setHasTrade(true)
    updateTrade({ expected: value })
    chooseVehicle(slug, vehicleTitle(vehicle), { go: true })
  }

  if (!vehicle) return null

  return (
    <section id="negociacao-rapida" className="calc section" aria-labelledby="calc-title">
      <div className="container">
        <div className="calc__panel section--dark">
          <div className="calc__text">
            <Reveal as="p" className="meta" variant="fade">
              02 — Minha negociação
            </Reveal>
            <SplitText as="h2" id="calc-title" className="calc__title display" text="Quanto fica a volta?" />
            <Reveal as="p" className="calc__lead" delay={0.2}>
              Escolha um carro do estoque e diga quanto você espera pelo seu. A conta aparece linha a linha, como num extrato. Se o seu valer mais, a volta é sua.
            </Reveal>

            <Reveal className="calc__form" delay={0.3}>
              <label className="calc__field">
                <span className="meta">Quero este</span>
                <select className="calc__select" value={slug} onChange={(e) => setSlug(e.target.value)}>
                  {options.map((v) => (
                    <option key={v.slug} value={v.slug}>
                      {vehicleTitle(v)} · {priceLabel(v)}
                    </option>
                  ))}
                </select>
              </label>
              <div className="calc__field">
                <label className="meta" htmlFor="calc-value">
                  Meu carro vale (na minha conta)
                </label>
                <MoneyInput id="calc-value" value={value} onChange={setValue} />
              </div>
            </Reveal>
          </div>

          <Reveal className="calc__ledger" delay={0.2}>
            <DealResult
              price={price}
              priceLabel={priceLabel(vehicle)}
              trade={trade}
              deal={deal}
              tone="dark"
              disclaimer={settings.trade.disclaimer}
            />
            <div className="calc__actions">
              <button type="button" className="btn btn--light" onClick={continueDeal}>
                Continuar negociação
              </button>
              <a
                href={whatsappLink(`${catira} Quero o ${vehicleTitle(vehicle)} e tenho um carro pra troca.`, settings.whatsapp)}
                className="btn btn--ghost"
                target="_blank"
                rel="noreferrer"
              >
                {catira}
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
