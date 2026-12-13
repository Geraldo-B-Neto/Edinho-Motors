import { useEffect, useState } from 'react'
import VehiclePhoto from '../components/vehicle/VehiclePhoto.jsx'
import VehicleBadges from '../components/vehicle/VehicleBadges.jsx'
import VehicleCard from '../components/vehicle/VehicleCard.jsx'
import Lightbox from '../components/Lightbox.jsx'
import CtaBanner from '../components/CtaBanner.jsx'
import Icon, { WhatsIcon } from '../components/Icon.jsx'
import MoneyInput from '../components/negotiation/MoneyInput.jsx'
import DealResult from '../components/negotiation/DealResult.jsx'
import FinancingSim from '../components/negotiation/FinancingSim.jsx'
import SplitText from '../components/motion/SplitText.jsx'
import Reveal from '../components/motion/Reveal.jsx'
import NotFound from './NotFound.jsx'
import { Link } from '../lib/router.jsx'
import { useNegotiation } from '../context/NegotiationContext.jsx'
import { markViewed } from '../lib/recentlyViewed.js'
import { whatsappLink } from '../config/site.js'
import {
  brl,
  computeDeal,
  effectivePrice,
  formatKm,
  priceLabel,
  similarVehicles,
  vehicleTitle,
} from '../lib/negotiation.js'
import '../components/vehicle/VehicleCard.css'
import './VehiclePage.css'

export default function VehiclePage({ slug, content }) {
  const { vehicles, categories, settings } = content
  const vehicle = vehicles.find((v) => v.slug === slug)
  const { chooseVehicle, updateTrade, setHasTrade, vehicleSlug, trade: savedTrade } = useNegotiation()
  const [photo, setPhoto] = useState(0)
  const [lightbox, setLightbox] = useState(null)
  const [tradeValue, setTradeValue] = useState(savedTrade.expected ?? null)

  useEffect(() => {
    if (!vehicle) return
    document.title = `${vehicleTitle(vehicle)} | ${settings.siteName}`
    markViewed(vehicle.slug)
    setPhoto(0)
  }, [vehicle, settings.siteName])

  if (!vehicle) return <NotFound />

  const title = vehicleTitle(vehicle)
  const price = effectivePrice(vehicle)
  const category = categories.find((c) => c.slug === vehicle.category)
  const hasPhotos = vehicle.images?.length > 0
  const images = hasPhotos ? vehicle.images : [null]
  const MainTag = hasPhotos ? 'button' : 'div'
  const similar = similarVehicles(vehicle, vehicles, 0.2, 4)
  const reserved = vehicle.status === 'reservado'
  const sold = vehicle.status === 'vendido'
  const inDeal = vehicleSlug === vehicle.slug

  const trade = tradeValue ? { min: tradeValue, max: tradeValue, debt: 0, source: 'cliente' } : { min: null, max: null, debt: 0 }
  const deal = computeDeal({ price, trade })

  const whatsMsg = reserved
    ? `Olá! O ${title} está reservado. Quero entrar na fila de interesse.`
    : `Olá! Tenho interesse no ${title} (${priceLabel(vehicle)}).${tradeValue ? ` Quero dar meu carro na troca (espero ${brl(tradeValue)}).` : ''}`

  const negotiate = () => {
    if (tradeValue) {
      setHasTrade(true)
      updateTrade({ expected: tradeValue })
    }
    chooseVehicle(vehicle.slug, title, { go: true })
  }

  const specs = [
    ['calendar', 'Ano', `${vehicle.yearFab}/${vehicle.yearModel}`],
    ['gauge', 'Quilometragem', formatKm(vehicle.km)],
    ['gear', 'Câmbio', vehicle.transmission],
    ['fuel', 'Combustível', vehicle.fuel],
    ['car', 'Motor', vehicle.engine],
    ['car', 'Cor', vehicle.color],
    ...(vehicle.doors ? [['car', 'Portas', vehicle.doors]] : []),
    ...(vehicle.plateEnd ? [['doc', 'Final da placa', vehicle.plateEnd]] : []),
  ]

  return (
    <div key={slug}>
      <section className="vp section" aria-labelledby="vp-title">
        <div className="container">
          <Reveal as="nav" className="crumbs" aria-label="Você está em" variant="fade">
            <ol>
              <li>
                <Link to="/">Início</Link>
              </li>
              <li>
                <Link to="/estoque">Estoque</Link>
              </li>
              {category && (
                <li>
                  <Link to={`/estoque?categoria=${category.slug}`}>{category.title}</Link>
                </li>
              )}
              <li aria-current="page">{title}</li>
            </ol>
          </Reveal>

          <div className="vp__grid">
            <div className="vp__gallery">
              {/* com fotos reais, a principal abre em tela cheia */}
              <MainTag
                {...(hasPhotos ? { type: 'button', onClick: () => setLightbox(photo), 'aria-label': 'Ampliar foto' } : {})}
                className="vp__main"
              >
                <VehiclePhoto vehicle={vehicle} index={photo} className="vp__photo" width={1600} priority key={photo} />
                <VehicleBadges vehicle={vehicle} max={3} className="vp__badges" />
              </MainTag>
              {images.length > 1 && (
                <ul className="vp__thumbs" aria-label="Fotos do veículo">
                  {images.map((_, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        className={`vp__thumb ${i === photo ? 'is-active' : ''}`}
                        onClick={() => setPhoto(i)}
                        aria-label={`Foto ${i + 1}`}
                        aria-pressed={i === photo}
                      >
                        <VehiclePhoto vehicle={vehicle} index={i} width={240} reveal={false} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {vehicle.video && (
                <a href={vehicle.video} className="btn btn--ghost vp__video" target="_blank" rel="noreferrer">
                  <Icon name="play" /> Ver vídeo do veículo
                </a>
              )}
            </div>

            <div className="vp__info">
              <p className="vp__brand">
                {vehicle.brand} {category && <span>· {category.title}</span>}
              </p>
              <SplitText as="h1" id="vp-title" className="vp__title display" text={`${vehicle.model} ${vehicle.yearModel}`} />
              <p className="vp__version">{vehicle.version}</p>

              <div className="vp__price">
                {vehicle.promoPrice && !vehicle.sobConsulta && <s>{brl(vehicle.price)}</s>}
                <strong className="num">{priceLabel(vehicle)}</strong>
                {vehicle.sobConsulta && <span>Valor sob consulta: fale com um vendedor.</span>}
              </div>

              <ul className="vp__quick">
                {specs.slice(0, 4).map(([icon, label, value]) => (
                  <li key={label}>
                    <Icon name={icon} />
                    <span>
                      <small>{label}</small>
                      {value}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="vp__actions">
                {!sold && !reserved && (
                  <button type="button" className="btn btn--accent btn--block" onClick={negotiate}>
                    {inDeal ? 'Continuar minha negociação' : 'Negociar este veículo'}
                  </button>
                )}
                {!sold && (
                  <a href={whatsappLink(whatsMsg, settings.whatsapp)} className="btn btn--whats btn--block" target="_blank" rel="noreferrer">
                    <WhatsIcon /> {reserved ? 'Entrar na fila de interesse' : 'Tenho interesse'}
                  </a>
                )}
              </div>
              {reserved && <p className="vp__notice">Reservado para outro cliente. Se o negócio não fechar, você é avisado primeiro.</p>}
              {sold && <p className="vp__notice">Este veículo já foi vendido. Veja os similares abaixo.</p>}
            </div>
          </div>
        </div>
      </section>

      {/* Simuladores */}
      {!sold && price && (
        <section className="vp-sim section" aria-label="Simuladores">
          <div className="container vp-sim__grid">
            <Reveal className="vp-sim__card">
              <p className="eyebrow">Simulador de troca</p>
              <h2 className="vp-sim__title display">E se o seu carro entrar no negócio?</h2>
              {vehicle.acceptsTrade ? (
                <>
                  <div className="field">
                    <label htmlFor="vp-trade">Quanto você espera pelo seu carro</label>
                    <MoneyInput id="vp-trade" value={tradeValue} onChange={setTradeValue} placeholder="Ex.: 45.000" />
                    <span className="field__hint">
                      Não sabe? Em <Link to="/negociacao">Minha negociação</Link> você consulta a FIPE do seu carro.
                    </span>
                  </div>
                  <DealResult price={price} priceLabel={priceLabel(vehicle)} trade={trade} deal={deal} disclaimer={settings.trade.disclaimer} compact />
                  <button type="button" className="btn btn--accent btn--block" onClick={negotiate}>
                    Continuar com essa troca
                  </button>
                </>
              ) : (
                <p className="muted">Este veículo não aceita troca. Fale com o vendedor para outras condições.</p>
              )}
            </Reveal>

            {vehicle.acceptsFinancing && (
              <Reveal className="vp-sim__card" delay={0.1}>
                <p className="eyebrow">Simulador de financiamento</p>
                <h2 className="vp-sim__title display">Quanto fica a parcela?</h2>
                <FinancingSim amount={price} financing={settings.financing} defaultDown={tradeValue ?? undefined} key={tradeValue ? 'troca' : 'sem'} />
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* Ficha técnica */}
      <section className="vp-specs section" aria-labelledby="vp-specs-title">
        <div className="container vp-specs__grid">
          <Reveal>
            <p className="eyebrow">Ficha técnica</p>
            <h2 id="vp-specs-title" className="vp-sim__title display">
              Tudo sobre o {vehicle.model}
            </h2>
            <p className="vp-specs__desc">{vehicle.description}</p>
            <VehicleBadges vehicle={vehicle} className="vp-specs__badges" />
          </Reveal>
          <Reveal delay={0.1}>
            <dl className="vp-specs__list">
              {specs.map(([, label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {vehicle.options?.length > 0 && (
              <>
                <h3 className="vp-specs__sub">Opcionais</h3>
                <ul className="vp-specs__options">
                  {vehicle.options.map((o) => (
                    <li key={o}>
                      <Icon name="check" /> {o}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Reveal>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="section" aria-labelledby="vp-similar-title">
          <div className="container">
            <header className="sec-head">
              <p className="eyebrow">Na mesma faixa</p>
              <SplitText as="h2" id="vp-similar-title" className="sec-head__title display" text="Similares que também aceitam troca" />
            </header>
            <div className="v-grid v-grid--4">
              {similar.map((v, i) => (
                <VehicleCard key={v.slug} vehicle={v} delay={i * 0.06} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBanner
        id="cta-veiculo"
        title={`Seu carro pode virar a entrada do ${vehicle.model}.`}
        settings={settings}
        vehicle={vehicle}
        message={whatsMsg}
        primary={sold || reserved ? undefined : { onClick: negotiate, label: 'Negociar este veículo' }}
      />

      {hasPhotos && lightbox !== null && (
        <Lightbox
          images={images.map((img) => (img ? { ...img, alt: title } : null))}
          index={lightbox}
          onClose={() => setLightbox(null)}
          onChange={setLightbox}
        />
      )}
    </div>
  )
}
