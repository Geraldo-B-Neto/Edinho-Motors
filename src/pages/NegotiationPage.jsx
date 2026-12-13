import { useEffect, useId, useMemo, useState } from 'react'
import VehiclePhoto from '../components/vehicle/VehiclePhoto.jsx'
import VehicleCard from '../components/vehicle/VehicleCard.jsx'
import MoneyInput from '../components/negotiation/MoneyInput.jsx'
import DealResult from '../components/negotiation/DealResult.jsx'
import FipeLookup from '../components/negotiation/FipeLookup.jsx'
import FinancingSim from '../components/negotiation/FinancingSim.jsx'
import SplitText from '../components/motion/SplitText.jsx'
import Reveal from '../components/motion/Reveal.jsx'
import { WhatsIcon } from '../components/Icon.jsx'
import { Link } from '../lib/router.jsx'
import { useNegotiation } from '../context/NegotiationContext.jsx'
import { getRecentlyViewed } from '../lib/recentlyViewed.js'
import { formatPhone, isValidPhone } from '../lib/phone.js'
import { buildProposalRow, isSupabaseConfigured, submitProposal } from '../lib/supabase.js'
import { whatsappLink } from '../config/site.js'
import {
  brl,
  computeDeal,
  effectivePrice,
  formatKm,
  priceLabel,
  similarVehicles,
  tradeEstimate,
  vehicleTitle,
} from '../lib/negotiation.js'
import '../components/vehicle/VehicleCard.css'
import '../components/negotiation/Negotiation.css'
import './NegotiationPage.css'

const CONDITIONS = ['Nunca bateu', 'Pintura original', 'Pneus em bom estado', 'Manual e chave reserva', 'Revisões em dia', 'Precisa de reparos']

/*
 * Minha negociação, em duas etapas:
 *   /negociacao          → carro desejado + carro na troca + pagamento, com a volta ao vivo
 *   /negociacao/contato  → só nome e telefone, com o resumo da negociação
 */
export default function NegotiationPage({ step, content }) {
  const { vehicles, settings } = content
  const neg = useNegotiation()
  const [sent, setSent] = useState(null)

  useEffect(() => {
    document.title = `Minha negociação | ${settings.siteName}`
    if (step === 'negocio') setSent(null)
  }, [step, settings.siteName])

  const vehicle = vehicles.find((v) => v.slug === neg.vehicleSlug && v.status !== 'vendido') ?? null
  const price = effectivePrice(vehicle)
  const trade = neg.hasTrade ? tradeEstimate(neg.trade, settings.trade) : null
  const deal = computeDeal({ price: price ?? 0, trade })
  const summary = { vehicle, price, trade, deal, hasTrade: neg.hasTrade, tradeData: neg.trade, payment: neg.payment }
  const tradeFilled = neg.hasTrade && Boolean(neg.trade.fipe || (neg.trade.brand && neg.trade.model))
  const canContinue = Boolean(vehicle) || tradeFilled

  return (
    <div className="neg-page">
      <section className="neg section" aria-labelledby="neg-title">
        <div className="container">
          <NegSteps current={step} sent={Boolean(sent)} canContinue={canContinue} />
          {step === 'contato' ? (
            <ContactStep summary={summary} settings={settings} sent={sent} onSent={setSent} canContinue={canContinue} />
          ) : (
            <DealStep summary={summary} vehicles={vehicles} settings={settings} canContinue={canContinue} tradeFilled={tradeFilled} />
          )}
        </div>
      </section>

      {step === 'negocio' && <Suggestions vehicle={vehicle} vehicles={vehicles} />}

      {step === 'negocio' && canContinue && (
        <div className="neg-bar" role="region" aria-label="Resumo e próxima etapa">
          <MiniResult summary={summary} />
          <Link to="/negociacao/contato" className="btn btn--accent neg-bar__btn">
            Completei
          </Link>
        </div>
      )}
    </div>
  )
}

/* ---------- Etapas ---------- */
function NegSteps({ current, sent, canContinue }) {
  const steps = [
    { id: 'negocio', label: 'Negociação', to: '/negociacao' },
    { id: 'contato', label: 'Contato', to: '/negociacao/contato' },
  ]
  return (
    <nav className="neg-steps" aria-label="Etapas da negociação">
      <ol>
        {steps.map((s, i) => {
          const done = (current === 'contato' && s.id === 'negocio') || (sent && s.id === 'contato')
          const cls = [s.id === current && 'is-current', done && 'is-done'].filter(Boolean).join(' ')
          const label = (
            <>
              <span className="neg-steps__num num">{done ? '✓' : i + 1}</span>
              <span>{s.label}</span>
            </>
          )
          const linkable = s.id !== current && !sent && (s.id === 'negocio' || canContinue)
          return (
            <li key={s.id} className={cls}>
              {linkable ? <Link to={s.to}>{label}</Link> : <span aria-current={s.id === current ? 'step' : undefined}>{label}</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/* ---------- Resultado resumido (barra do celular) ---------- */
function MiniResult({ summary }) {
  const { deal, price, vehicle, trade } = summary
  if (!vehicle) return <span className="neg-bar__text">Avaliação do seu veículo</span>
  if (price == null) return <span className="neg-bar__text">Valor sob consulta</span>
  if (deal.pending) return <span className="neg-bar__text">Falta o valor do seu carro</span>
  const receive = deal.direction === 'recebe'
  const value = receive ? -deal.low : deal.high
  return (
    <span className={`neg-bar__text ${receive ? 'is-receive' : ''}`}>
      <small>{receive ? 'Você recebe até' : trade ? 'Volta de até' : 'Total'}</small>
      <strong className="num">{brl(value)}</strong>
    </span>
  )
}

/* ---------- Etapa 1 ---------- */
function DealStep({ summary, vehicles, settings, canContinue, tradeFilled }) {
  const neg = useNegotiation()
  const { vehicle, price, trade, deal } = summary
  const id = useId()
  const options = vehicles.filter((v) => v.status === 'disponivel')
  const payAmount = Math.max(0, deal.high)
  const receives = vehicle && price != null && !deal.pending && deal.direction === 'recebe'

  const toggleCondition = (c) => {
    const list = neg.trade.conditions.includes(c) ? neg.trade.conditions.filter((x) => x !== c) : [...neg.trade.conditions, c]
    neg.updateTrade({ conditions: list })
  }

  return (
    <>
      <header className="neg__head">
        <Reveal as="p" className="eyebrow" variant="fade">
          Etapa 1 de 2 · monte o negócio
        </Reveal>
        <SplitText as="h1" id="neg-title" className="neg__title display" text="Minha negociação" mode="chars" />
        <Reveal as="p" className="neg__intro" delay={0.2}>
          Escolha o carro, conte sobre o seu e veja a volta na hora. Nada é enviado até a próxima etapa.
        </Reveal>
      </header>

      <div className="neg__grid">
        <div className="neg__main">
          {/* 1. Carro desejado */}
          <Reveal as="section" className="neg-block" aria-labelledby={`${id}-b1`}>
            <h2 id={`${id}-b1`} className="neg-block__title display">
              <span className="num">1</span> O veículo que você quer
            </h2>
            {vehicle ? (
              <div className="neg-car">
                <VehiclePhoto vehicle={vehicle} className="neg-car__photo" width={480} reveal={false} />
                <div className="neg-car__info">
                  <p className="neg-car__brand">{vehicle.brand}</p>
                  <p className="neg-car__title display">
                    {vehicle.model} {vehicle.yearModel}
                  </p>
                  <p className="neg-car__meta">
                    {vehicle.version} · {formatKm(vehicle.km)}
                  </p>
                  <p className="neg-car__price num">{priceLabel(vehicle)}</p>
                </div>
                <div className="neg-car__actions">
                  <Link to={`/estoque/${vehicle.slug}`} className="link-arrow">
                    Ver ficha
                  </Link>
                  <button type="button" className="neg-car__remove" onClick={neg.clearVehicle}>
                    Trocar de veículo
                  </button>
                </div>
              </div>
            ) : (
              <div className="neg-pick">
                <div className="field">
                  <label htmlFor={`${id}-pick`}>Escolha no estoque</label>
                  <select id={`${id}-pick`} className="select" value="" onChange={(e) => e.target.value && neg.chooseVehicle(e.target.value)}>
                    <option value="">Selecione um veículo</option>
                    {options.map((v) => (
                      <option key={v.slug} value={v.slug}>
                        {vehicleTitle(v)} · {priceLabel(v)}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="field__hint">
                  Ou <Link to="/estoque">navegue pelo estoque</Link>. Só quer vender ou avaliar o seu? Pule para o passo 2.
                </p>
              </div>
            )}
          </Reveal>

          {/* 2. Carro na troca */}
          <Reveal as="section" className="neg-block" aria-labelledby={`${id}-b2`} delay={0.05}>
            <h2 id={`${id}-b2`} className="neg-block__title display">
              <span className="num">2</span> Seu veículo na troca
            </h2>
            <div className="options" role="radiogroup" aria-label="Vai dar um veículo na troca?">
              <label className="option">
                <input type="radio" name={`${id}-has`} checked={neg.hasTrade} onChange={() => neg.setHasTrade(true)} />
                Sim, tenho um para trocar
              </label>
              <label className="option">
                <input type="radio" name={`${id}-has`} checked={!neg.hasTrade} onChange={() => neg.setHasTrade(false)} />
                Não, sem troca
              </label>
            </div>

            {neg.hasTrade && (
              <div className="neg-trade">
                <FipeLookup trade={neg.trade} onChange={neg.updateTrade} tradeConfig={settings.trade} />

                <div className="neg-trade__row">
                  <div className="field">
                    <label htmlFor={`${id}-km`}>Quilometragem</label>
                    <input
                      id={`${id}-km`}
                      className="input"
                      inputMode="numeric"
                      placeholder="Ex.: 85.000"
                      value={neg.trade.km ? neg.trade.km.toLocaleString('pt-BR') : ''}
                      onChange={(e) => neg.updateTrade({ km: Number(e.target.value.replace(/\D/g, '').slice(0, 7)) || null })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={`${id}-color`}>Cor</label>
                    <input id={`${id}-color`} className="input" maxLength={30} placeholder="Ex.: Prata" value={neg.trade.color} onChange={(e) => neg.updateTrade({ color: e.target.value })} />
                  </div>
                </div>

                <fieldset className="field neg-trade__conditions">
                  <legend className="field__label">Estado do veículo</legend>
                  <div className="options">
                    {CONDITIONS.map((c) => (
                      <label key={c} className="option">
                        <input type="checkbox" checked={neg.trade.conditions.includes(c)} onChange={() => toggleCondition(c)} />
                        {c}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="neg-trade__row">
                  <fieldset className="field neg-trade__fin">
                    <legend className="field__label">Está financiado?</legend>
                    <div className="options">
                      <label className="option">
                        <input type="radio" name={`${id}-fin`} checked={!neg.trade.financed} onChange={() => neg.updateTrade({ financed: false })} />
                        Quitado
                      </label>
                      <label className="option">
                        <input type="radio" name={`${id}-fin`} checked={neg.trade.financed} onChange={() => neg.updateTrade({ financed: true })} />
                        Financiado
                      </label>
                    </div>
                  </fieldset>
                  {neg.trade.financed && (
                    <div className="field">
                      <label htmlFor={`${id}-debt`}>Saldo devedor (aprox.)</label>
                      <MoneyInput id={`${id}-debt`} value={neg.trade.debt} onChange={(v) => neg.updateTrade({ debt: v })} />
                      <span className="field__hint">A loja quita e desconta da avaliação.</span>
                    </div>
                  )}
                </div>

                <div className="field">
                  <label htmlFor={`${id}-exp`}>Quanto você espera pelo seu? (opcional)</label>
                  <MoneyInput id={`${id}-exp`} value={neg.trade.expected} onChange={(v) => neg.updateTrade({ expected: v })} placeholder="Deixe em branco para usar a FIPE" />
                  <span className="field__hint">
                    {neg.trade.expected ? 'A conta usa o seu valor.' : 'Sem valor, a conta usa a faixa de referência da FIPE.'}
                  </span>
                </div>
              </div>
            )}
          </Reveal>

          {/* 3. Pagamento */}
          {vehicle && price != null && (
            <Reveal as="section" className="neg-block" aria-labelledby={`${id}-b3`} delay={0.1}>
              <h2 id={`${id}-b3`} className="neg-block__title display">
                <span className="num">3</span> {receives ? 'A diferença é sua' : 'Como prefere pagar'}
              </h2>
              {receives ? (
                <p className="neg-receive">
                  Seu veículo vale mais que o escolhido: a loja paga a volta para você no fechamento, por Pix ou TED.
                </p>
              ) : (
                <>
                  <div className="options" role="radiogroup" aria-label="Forma de pagamento">
                    <label className="option">
                      <input
                        type="radio"
                        name={`${id}-pay`}
                        checked={neg.payment.method === 'a_vista'}
                        onChange={() => neg.updatePayment({ method: 'a_vista' })}
                      />
                      À vista
                    </label>
                    <label className="option">
                      <input
                        type="radio"
                        name={`${id}-pay`}
                        checked={neg.payment.method === 'financiamento'}
                        onChange={() => neg.updatePayment({ method: 'financiamento', term: neg.payment.term ?? settings.financing.defaultTerm })}
                      />
                      Financiar
                    </label>
                  </div>
                  {neg.payment.method === 'financiamento' && payAmount > 0 && (
                    <FinancingSim
                      amount={payAmount}
                      financing={settings.financing}
                      defaultDown={neg.payment.down ?? undefined}
                      onChange={({ down, term }) => neg.updatePayment({ down, term })}
                    />
                  )}
                </>
              )}
            </Reveal>
          )}
        </div>

        <aside className="neg-summary" aria-label="A conta da negociação">
          <p className="neg-summary__title display">A conta</p>
          {vehicle ? (
            <DealResult
              price={price}
              priceLabel={priceLabel(vehicle)}
              trade={trade}
              deal={deal}
              disclaimer={neg.hasTrade ? settings.trade.disclaimer : null}
            />
          ) : (
            <p className="neg-summary__empty">
              {tradeFilled
                ? 'Sem veículo escolhido: enviaremos a avaliação do seu e uma proposta de compra.'
                : 'Escolha um veículo do estoque ou preencha os dados do seu para ver a conta.'}
            </p>
          )}
          {canContinue ? (
            <Link to="/negociacao/contato" className="btn btn--accent btn--block">
              Completei minha negociação
            </Link>
          ) : (
            <p className="field__hint">Para continuar, escolha um veículo ou informe o seu.</p>
          )}
          <Link to="/estoque" className="btn btn--ghost btn--block">
            Continuar olhando o estoque
          </Link>
          <button type="button" className="neg-summary__reset" onClick={neg.reset}>
            Recomeçar do zero
          </button>
        </aside>
      </div>
    </>
  )
}

/* ---------- Similares + vistos por último ---------- */
function Suggestions({ vehicle, vehicles }) {
  const [recentSlugs] = useState(getRecentlyViewed)
  const similar = useMemo(() => (vehicle ? similarVehicles(vehicle, vehicles, 0.2, 4) : []), [vehicle, vehicles])
  const recent = recentSlugs
    .map((slug) => vehicles.find((v) => v.slug === slug && v.status !== 'vendido'))
    .filter(Boolean)
    .slice(0, 3)

  return (
    <>
      {similar.length > 0 && (
        <section className="neg-recs section" aria-labelledby="neg-similar">
          <div className="container">
            <header className="sec-head">
              <p className="eyebrow">Na mesma faixa de preço</p>
              <SplitText as="h2" id="neg-similar" className="sec-head__title display" text="Vale comparar antes de fechar" />
            </header>
            <div className="v-grid v-grid--4">
              {similar.map((v, i) => (
                <VehicleCard key={v.slug} vehicle={v} delay={i * 0.06} />
              ))}
            </div>
          </div>
        </section>
      )}
      {recent.length > 0 && (
        <section className="neg-recs section" aria-labelledby="neg-recent">
          <div className="container">
            <header className="sec-head">
              <p className="eyebrow">Seu histórico</p>
              <SplitText as="h2" id="neg-recent" className="sec-head__title display" text="Vistos por último" />
            </header>
            <div className="v-grid">
              {recent.map((v, i) => (
                <VehicleCard key={v.slug} vehicle={v} delay={i * 0.06} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}

/* ---------- Etapa 2 ---------- */
function tradeLabel(t) {
  return t.fipe?.label || [t.brand, t.model, t.year].filter(Boolean).join(' ')
}

/** Mensagem pronta para o WhatsApp com o resumo da negociação. */
function whatsSummary(summary, nome) {
  const { vehicle, trade, tradeData, deal, hasTrade, payment } = summary
  const lines = [`Olá! Sou ${nome || 'cliente'} e montei uma negociação no site.`]
  if (vehicle) lines.push(`Quero: ${vehicleTitle(vehicle)} (${priceLabel(vehicle)})`)
  if (hasTrade && tradeLabel(tradeData)) {
    lines.push(`Na troca: ${tradeLabel(tradeData)}${tradeData.km ? `, ${formatKm(tradeData.km)}` : ''}${tradeData.financed ? ' (financiado)' : ''}`)
    if (trade?.min != null) lines.push(`Valor considerado: ${trade.min === trade.max ? brl(trade.min) : `${brl(trade.min)} a ${brl(trade.max)}`}`)
  }
  if (vehicle && !deal.pending && summary.price != null) {
    if (deal.direction === 'recebe') lines.push(`Volta para mim: até ${brl(-deal.low)}`)
    else lines.push(`Volta: até ${brl(deal.high)}${payment.method === 'financiamento' ? ` (quero financiar em ${payment.term}x)` : ''}`)
  }
  return lines.join('\n')
}

function Recap({ summary, editable }) {
  const { vehicle, tradeData, hasTrade, price, trade, deal } = summary
  return (
    <aside className="neg-recap" aria-label="Resumo da negociação">
      <div className="neg-recap__head">
        <p className="neg-summary__title display">Sua negociação</p>
        {editable && (
          <Link to="/negociacao" className="neg-recap__edit">
            Editar
          </Link>
        )}
      </div>
      {vehicle && (
        <div className="neg-recap__item">
          <VehiclePhoto vehicle={vehicle} className="neg-recap__photo" width={200} reveal={false} />
          <div>
            <small>Você quer</small>
            <strong>{vehicleTitle(vehicle)}</strong>
            <span className="num">{priceLabel(vehicle)}</span>
          </div>
        </div>
      )}
      {hasTrade && tradeLabel(tradeData) && (
        <div className="neg-recap__item">
          <span className="neg-recap__swap" aria-hidden="true">
            ⇄
          </span>
          <div>
            <small>Na troca</small>
            <strong>{tradeLabel(tradeData)}</strong>
            <span>
              {[tradeData.km && formatKm(tradeData.km), tradeData.color, tradeData.financed && 'financiado'].filter(Boolean).join(' · ')}
            </span>
          </div>
        </div>
      )}
      {vehicle && <DealResult price={price} priceLabel={priceLabel(vehicle)} trade={hasTrade ? trade : null} deal={deal} compact />}
    </aside>
  )
}

function ContactStep({ summary, settings, sent, onSent, canContinue }) {
  const neg = useNegotiation()
  const id = useId()
  const [form, setForm] = useState({ nome: '', telefone: '', website: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')

  if (sent) return <SentState sent={sent} settings={settings} />

  if (!canContinue) {
    return (
      <div className="neg-empty">
        <h1 id="neg-title" className="display">
          Sua negociação está vazia.
        </h1>
        <p>Escolha um veículo ou informe o seu para a gente montar a proposta.</p>
        <Link to="/negociacao" className="btn btn--accent">
          Montar minha negociação
        </Link>
      </div>
    )
  }

  const update = (field) => (e) => {
    const value = field === 'telefone' ? formatPhone(e.target.value) : e.target.value
    setForm((f) => ({ ...f, [field]: value }))
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (form.website) return
    const found = {}
    if (form.nome.trim().length < 2) found.nome = 'Informe seu nome.'
    if (!isValidPhone(form.telefone)) found.telefone = 'Informe um telefone com DDD.'
    setErrors(found)
    if (Object.keys(found).length) {
      document.getElementById(`${id}-${Object.keys(found)[0]}`)?.focus()
      return
    }
    setStatus('sending')
    const { vehicle, price, trade, deal, hasTrade, tradeData, payment } = summary
    const method = vehicle && deal.direction === 'recebe' ? 'troca_volta_cliente' : payment.method
    try {
      const row = buildProposalRow({
        nome: form.nome,
        telefone: form.telefone,
        vehicle: vehicle ? { slug: vehicle.slug, title: vehicleTitle(vehicle), price } : null,
        trade: hasTrade && tradeLabel(tradeData) ? tradeData : null,
        payment: { ...payment, method: hasTrade && method !== 'troca_volta_cliente' ? `troca_${method}` : method },
        deal: vehicle && price != null && !deal.pending ? deal : null,
        origem: vehicle ? `negociacao:${vehicle.slug}` : 'negociacao:avaliacao',
      })
      const res = await submitProposal(row)
      onSent({ summary: { ...summary, trade: trade && { ...trade } }, nome: form.nome.trim().split(' ')[0], telefone: form.telefone, simulated: res.simulated })
      neg.reset()
      window.scrollTo({ top: 0 })
    } catch (err) {
      console.error('[propostas] Falha no envio', err)
      setStatus('error')
    }
  }

  const field = (name) => ({
    id: `${id}-${name}`,
    name,
    value: form[name],
    onChange: update(name),
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${id}-${name}-err` : undefined,
  })

  return (
    <>
      <header className="neg__head">
        <Reveal as="p" className="eyebrow" variant="fade">
          Etapa 2 de 2 · último passo
        </Reveal>
        <SplitText as="h1" id="neg-title" className="neg__title display" text="Para quem mandamos a proposta?" />
      </header>
      <div className="neg__grid">
        <form className="neg-form" onSubmit={onSubmit} noValidate>
          <p className="neg__intro">
            Só nome e telefone. Um vendedor confere a sua negociação e responde pelo WhatsApp com a proposta por escrito.
          </p>
          <div className="field">
            <label htmlFor={`${id}-nome`}>Seu nome</label>
            <input {...field('nome')} className="input neg-form__input" autoComplete="name" maxLength={120} placeholder="Como podemos te chamar?" />
            {errors.nome && (
              <span id={`${id}-nome-err`} className="field__error" role="alert">
                {errors.nome}
              </span>
            )}
          </div>
          <div className="field">
            <label htmlFor={`${id}-telefone`}>Telefone / WhatsApp</label>
            <input {...field('telefone')} className="input neg-form__input" type="tel" inputMode="tel" autoComplete="tel" placeholder="(00) 00000-0000" />
            {errors.telefone && (
              <span id={`${id}-telefone-err`} className="field__error" role="alert">
                {errors.telefone}
              </span>
            )}
          </div>
          <div className="hp" aria-hidden="true">
            <label htmlFor={`${id}-website`}>Não preencha</label>
            <input {...field('website')} tabIndex={-1} autoComplete="off" />
          </div>
          {status === 'error' && (
            <p className="field__error" role="alert">
              Não foi possível enviar agora. Tente de novo ou chame no WhatsApp.
            </p>
          )}
          <button type="submit" className="btn btn--accent btn--block" disabled={status === 'sending'}>
            {status === 'sending' ? 'Enviando…' : 'Receber minha proposta'}
          </button>
          <p className="deal__note">
            Usamos seus dados só para responder esta negociação. Placa e documentos são pedidos apenas na avaliação presencial.
            {!isSupabaseConfigured && ' (Modo demonstração: configure o Supabase no .env para salvar as propostas.)'}
          </p>
        </form>
        <Recap summary={summary} editable />
      </div>
    </>
  )
}

function SentState({ sent, settings }) {
  const message = whatsSummary(sent.summary, sent.nome)
  return (
    <div className="neg-sent" role="status">
      <div className="neg-sent__text">
        <p className="eyebrow">Proposta enviada</p>
        <h1 id="neg-title" className="neg__title display">
          Fechado, {sent.nome}! Agora é com a gente.
        </h1>
        <p className="neg__intro">
          Um vendedor vai conferir tudo e responder no <strong>{sent.telefone}</strong>. Quer adiantar? Mande o resumo no WhatsApp
          agora mesmo.
        </p>
        {sent.simulated && <p className="deal__note">Modo demonstração: o Supabase ainda não está configurado, então nada foi salvo.</p>}
        <div className="neg-sent__actions">
          <a href={whatsappLink(message, settings.whatsapp)} className="btn btn--whats" target="_blank" rel="noreferrer">
            <WhatsIcon /> Mandar resumo no WhatsApp
          </a>
          <Link to="/estoque" className="btn btn--ghost">
            Voltar ao estoque
          </Link>
        </div>
      </div>
      <Recap summary={sent.summary} />
    </div>
  )
}
