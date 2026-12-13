import { useEffect, useId, useState } from 'react'
import MoneyInput from '../components/negotiation/MoneyInput.jsx'
import FipeLookup from '../components/negotiation/FipeLookup.jsx'
import FinancingSim from '../components/negotiation/FinancingSim.jsx'
import SplitText from '../components/motion/SplitText.jsx'
import Reveal from '../components/motion/Reveal.jsx'
import { WhatsIcon } from '../components/Icon.jsx'
import NotFound from './NotFound.jsx'
import { Link } from '../lib/router.jsx'
import { useNegotiation } from '../context/NegotiationContext.jsx'
import { whatsappLink } from '../config/site.js'
import { brl, effectivePrice, fipeRange, formatKm, installment, priceLabel, vehicleTitle } from '../lib/negotiation.js'
import '../components/negotiation/Negotiation.css'
import './NegotiationPage.css'
import './ServiceDealPage.css'

/*
 * Negociação específica por serviço (/servicos/<slug>/negociacao).
 * Cada tela monta um resumo próprio e envia tudo pronto para o WhatsApp.
 *   compramos-seu-carro → venda do carro do cliente para a loja
 *   consignacao         → a loja anuncia e vende o carro do cliente
 *   financiamento       → simulação de parcela + perfil
 */

const CONDITIONS = ['Nunca bateu', 'Pintura original', 'Pneus em bom estado', 'Manual e chave reserva', 'Revisões em dia', 'Precisa de reparos']
const DEADLINES = [30, 60, 90]
const KEEP = ['No pátio da loja', 'Fica comigo, a loja anuncia']
const PAYOUT = ['Pix / transferência à vista', 'Usar de entrada em outro carro']
const WORK = ['CLT', 'Autônomo', 'Empresário', 'Aposentado / pensionista']
const INCOME = ['Até R$ 3 mil', 'R$ 3 mil a 6 mil', 'R$ 6 mil a 10 mil', 'Acima de R$ 10 mil']

const COPY = {
  'compramos-seu-carro': {
    kind: 'venda',
    label: 'venda do meu carro',
    eyebrow: 'Negociação · Venda',
    title: 'Quanto vale o seu carro pra gente?',
    intro: 'Conte sobre o carro e veja a faixa de compra pela FIPE. Saldo de financiamento a gente quita e desconta na hora.',
  },
  consignacao: {
    kind: 'consignacao',
    label: 'consignação',
    eyebrow: 'Negociação · Consignação',
    title: 'A gente vende o seu carro por você.',
    intro: 'Defina o preço e o prazo. A loja fotografa, anuncia e mostra para os clientes. Se eu tooh na tela, eéhh venda, bb.',
  },
  financiamento: {
    kind: 'financiamento',
    label: 'financiamento',
    eyebrow: 'Negociação · Financiamento',
    title: 'Monte a parcela que cabe no bolso.',
    intro: 'Escolha o carro ou informe o valor, ajuste entrada e prazo. A gente leva a ficha aos bancos e traz a melhor resposta.',
  },
}

const emptyCar = { type: 'carros', fipeIds: null, fipe: null, brand: '', model: '', year: '', km: '', conditions: [] }
const carLabel = (c) => c.fipe?.label || [c.brand, c.model, c.year].filter(Boolean).join(' ')
const pct = (v) => `${v > 0 ? '+' : ''}${Math.round(v * 100)}%`

export default function ServiceDealPage({ slug, content }) {
  const { services, settings, vehicles } = content
  const service = services.find((s) => s.slug === slug)
  const copy = COPY[slug]

  useEffect(() => {
    if (service && copy) document.title = `Negociação: ${service.title} | ${settings.siteName}`
  }, [service, copy, settings.siteName])

  if (!service || !copy) return <NotFound />

  return (
    <div className="neg-page sdeal" key={slug}>
      <section className="neg section" aria-labelledby="sdeal-title">
        <div className="container">
          <Reveal as="nav" className="crumbs" aria-label="Você está em" variant="fade">
            <ol>
              <li>
                <Link to="/">Início</Link>
              </li>
              <li>
                <Link to={`/servicos/${service.slug}`}>{service.title}</Link>
              </li>
              <li aria-current="page">Negociação</li>
            </ol>
          </Reveal>

          <header className="neg__head">
            <Reveal as="p" className="eyebrow" variant="fade">
              {copy.eyebrow}
            </Reveal>
            <SplitText as="h1" id="sdeal-title" className="neg__title display" text={copy.title} />
            <Reveal as="p" className="neg__intro" delay={0.2}>
              {copy.intro} Nada é enviado até você tocar em <strong>Enviar no WhatsApp</strong>.
            </Reveal>
          </header>

          {copy.kind === 'venda' && <SellDeal service={{ ...service, label: copy.label }} settings={settings} />}
          {copy.kind === 'consignacao' && <ConsignDeal service={{ ...service, label: copy.label }} settings={settings} />}
          {copy.kind === 'financiamento' && <FinanceDeal service={{ ...service, label: copy.label }} settings={settings} vehicles={vehicles} />}
        </div>
      </section>
    </div>
  )
}

/* ---------------------------------------------------------------- Venda */
function SellDeal({ service, settings }) {
  const id = useId()
  const [car, setCar] = useState(emptyCar)
  const [financed, setFinanced] = useState(false)
  const [payoff, setPayoff] = useState(null)
  const [expected, setExpected] = useState(null)
  const [payout, setPayout] = useState(PAYOUT[0])

  const range = car.fipe?.value ? fipeRange(car.fipe.value, settings.trade) : null
  const debt = financed ? payoff ?? 0 : 0
  const net = range ? { min: Math.max(0, range.min - debt), max: Math.max(0, range.max - debt) } : null
  const label = carLabel(car)

  const lines = [
    ['Seu carro', label || '—'],
    car.km && ['Quilometragem', formatKm(car.km)],
    car.fipe?.value && ['Tabela FIPE', brl(car.fipe.value)],
    range && ['Faixa de compra', `${brl(range.min)} a ${brl(range.max)}`],
    financed && ['Saldo devedor', payoff ? `− ${brl(payoff)}` : 'A informar'],
    expected && ['Você espera', brl(expected)],
    ['Recebimento', payout],
  ]

  const message = () =>
    [
      `Quero vender meu carro para a loja.`,
      `Carro: ${label}${car.km ? `, ${formatKm(car.km)}` : ''}`,
      car.conditions.length && `Estado: ${car.conditions.join(', ')}`,
      car.fipe?.value && `FIPE: ${brl(car.fipe.value)}`,
      financed && `Financiado: saldo devedor ${payoff ? brl(payoff) : 'a informar'}`,
      expected && `Espero receber: ${brl(expected)}`,
      `Como quero receber: ${payout}`,
    ]

  return (
    <div className="neg__grid">
      <div className="neg__main">
        <Block n={1} title="O seu carro">
          <FipeLookup trade={car} onChange={(p) => setCar((c) => ({ ...c, ...p }))} tradeConfig={settings.trade} rangeLabel="Faixa de compra" />
        </Block>

        <Block n={2} title="Estado e documentação">
          <CarDetails car={car} setCar={setCar} />
          <fieldset className="field">
            <legend className="field__label">Ainda está financiado?</legend>
            <div className="options">
              <Radio name={`${id}-fin`} checked={!financed} onChange={() => setFinanced(false)} label="Não, está quitado" />
              <Radio name={`${id}-fin`} checked={financed} onChange={() => setFinanced(true)} label="Sim, tem saldo" />
            </div>
          </fieldset>
          {financed && (
            <div className="field">
              <label htmlFor={`${id}-payoff`}>Saldo para quitar</label>
              <MoneyInput id={`${id}-payoff`} value={payoff} onChange={setPayoff} />
              <span className="field__hint">A gente quita direto no banco e desconta do valor.</span>
            </div>
          )}
        </Block>

        <Block n={3} title="Valor e recebimento">
          <div className="field">
            <label htmlFor={`${id}-exp`}>Quanto você espera receber? (opcional)</label>
            <MoneyInput id={`${id}-exp`} value={expected} onChange={setExpected} />
          </div>
          <Choice legend="Como quer receber" name={`${id}-pay`} list={PAYOUT} value={payout} onChange={setPayout} />
        </Block>
      </div>

      <Ledger
        title="Sua venda"
        lines={lines}
        resultLabel={debt ? 'Estimativa para você, já quitado' : 'Estimativa para você'}
        result={net ? (net.min === net.max ? brl(net.min) : `${brl(net.min)} a ${brl(net.max)}`) : null}
        pendingText="Escolha o carro na FIPE para ver a faixa"
        note={settings.trade.disclaimer}
        service={service}
        settings={settings}
        isReady={Boolean(label)}
        missing="Informe marca, modelo e ano do carro."
        buildMessage={message}
      />
    </div>
  )
}

/* ---------------------------------------------------------- Consignação */
function ConsignDeal({ service, settings }) {
  const id = useId()
  const [car, setCar] = useState(emptyCar)
  const [ask, setAsk] = useState(null)
  const [days, setDays] = useState(DEADLINES[1])
  const [keep, setKeep] = useState(KEEP[0])

  const fipe = car.fipe?.value ?? null
  const diff = fipe && ask ? ask / fipe - 1 : null
  const label = carLabel(car)

  const lines = [
    ['Seu carro', label || '—'],
    car.km && ['Quilometragem', formatKm(car.km)],
    fipe && ['Tabela FIPE', brl(fipe)],
    diff != null && ['Pedido x FIPE', pct(diff)],
    ['Prazo de venda', `${days} dias`],
    ['Onde fica', keep],
  ]

  const message = () =>
    [
      `Quero deixar meu carro em consignação.`,
      `Carro: ${label}${car.km ? `, ${formatKm(car.km)}` : ''}`,
      car.conditions.length && `Estado: ${car.conditions.join(', ')}`,
      fipe && `FIPE: ${brl(fipe)}`,
      ask && `Preço de venda que eu quero: ${brl(ask)}`,
      `Prazo: ${days} dias`,
      `Carro fica: ${keep.toLowerCase()}`,
    ]

  return (
    <div className="neg__grid">
      <div className="neg__main">
        <Block n={1} title="O carro para consignar">
          <FipeLookup trade={car} onChange={(p) => setCar((c) => ({ ...c, ...p }))} tradeConfig={{ ...settings.trade, showFipeRange: false }} />
        </Block>

        <Block n={2} title="Estado do carro">
          <CarDetails car={car} setCar={setCar} />
        </Block>

        <Block n={3} title="Preço e prazo">
          <div className="field">
            <label htmlFor={`${id}-ask`}>Por quanto você quer vender?</label>
            <MoneyInput id={`${id}-ask`} value={ask} onChange={setAsk} />
            {diff != null && Math.abs(diff) > 0.1 && (
              <span className="field__hint">
                {diff > 0 ? 'Acima' : 'Abaixo'} da FIPE em {Math.abs(Math.round(diff * 100))}%. A gente ajusta junto na avaliação.
              </span>
            )}
          </div>
          <fieldset className="field">
            <legend className="field__label">Prazo para vender</legend>
            <div className="options">
              {DEADLINES.map((d) => (
                <Radio key={d} name={`${id}-days`} checked={days === d} onChange={() => setDays(d)} label={`${d} dias`} />
              ))}
            </div>
          </fieldset>
          <Choice legend="Onde o carro fica" name={`${id}-keep`} list={KEEP} value={keep} onChange={setKeep} />
        </Block>
      </div>

      <Ledger
        title="Sua consignação"
        lines={lines}
        resultLabel="Preço de anúncio"
        result={ask ? brl(ask) : null}
        pendingText="Defina o preço de venda"
        note="Comissão e responsabilidades combinadas por escrito na avaliação."
        service={service}
        settings={settings}
        isReady={Boolean(label)}
        missing="Informe marca, modelo e ano do carro."
        buildMessage={message}
      />
    </div>
  )
}

/* -------------------------------------------------------- Financiamento */
function FinanceDeal({ service, settings, vehicles }) {
  const id = useId()
  const neg = useNegotiation()
  const fin = settings.financing
  const stock = vehicles.filter((v) => v.status === 'disponivel' && effectivePrice(v))
  const [mode, setMode] = useState(stock.length ? 'estoque' : 'valor')
  const [slug, setSlug] = useState(() => (stock.some((v) => v.slug === neg.vehicleSlug) ? neg.vehicleSlug : ''))
  const [value, setValue] = useState(null)
  const [plan, setPlan] = useState({ down: null, term: fin.defaultTerm })
  const [work, setWork] = useState(WORK[0])
  const [income, setIncome] = useState(INCOME[1])
  const [hasTrade, setHasTrade] = useState(false)

  const vehicle = mode === 'estoque' ? stock.find((v) => v.slug === slug) ?? null : null
  const amount = mode === 'estoque' ? effectivePrice(vehicle) ?? 0 : value ?? 0
  const down = plan.down ?? Math.round((amount * fin.minDownPct) / 1000) * 1000
  const financed = Math.max(0, amount - down)
  const parcel = installment(financed, fin.monthlyRate, plan.term)
  const what = vehicle ? vehicleTitle(vehicle) : amount ? 'Carro de outro lugar' : ''

  const changeAmount = (fn) => (v) => {
    fn(v)
    setPlan((p) => ({ ...p, down: null }))
  }

  const lines = [
    ['Carro', what || '—'],
    amount > 0 && ['Valor', brl(amount)],
    amount > 0 && ['Entrada', brl(down)],
    amount > 0 && ['Financiado', brl(financed)],
    amount > 0 && ['Prazo', `${plan.term} meses`],
    financed > 0 && ['Total em parcelas', brl(parcel * plan.term)],
  ]

  const message = () =>
    [
      `Quero simular um financiamento.`,
      vehicle ? `Carro: ${vehicleTitle(vehicle)} (${priceLabel(vehicle)})` : `Valor do carro: ${brl(amount)}`,
      `Entrada: ${brl(down)}${hasTrade ? ' (tenho carro para dar na entrada)' : ''}`,
      `Prazo: ${plan.term}x de ${brl(parcel, { cents: true })} (simulação do site)`,
      `Trabalho: ${work} · Renda: ${income}`,
    ]

  return (
    <div className="neg__grid">
      <div className="neg__main">
        <Block n={1} title="O que você quer financiar">
          <fieldset className="field">
            <legend className="field__label">Carro</legend>
            <div className="options">
              {stock.length > 0 && (
                <Radio name={`${id}-mode`} checked={mode === 'estoque'} onChange={changeAmount(() => setMode('estoque'))} label="Um carro do estoque" />
              )}
              <Radio name={`${id}-mode`} checked={mode === 'valor'} onChange={changeAmount(() => setMode('valor'))} label="Outro carro / só o valor" />
            </div>
          </fieldset>
          {mode === 'estoque' ? (
            <div className="field">
              <label htmlFor={`${id}-car`}>Escolha o carro</label>
              <select id={`${id}-car`} className="select" value={slug} onChange={(e) => changeAmount(setSlug)(e.target.value)}>
                <option value="">Selecione</option>
                {stock.map((v) => (
                  <option key={v.slug} value={v.slug}>
                    {vehicleTitle(v)} · {priceLabel(v)}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="field">
              <label htmlFor={`${id}-value`}>Valor do carro</label>
              <MoneyInput id={`${id}-value`} value={value} onChange={changeAmount(setValue)} />
            </div>
          )}
        </Block>

        <Block n={2} title="Entrada e prazo">
          {amount > 0 ? (
            <FinancingSim key={amount} amount={amount} financing={fin} defaultDown={down} onChange={(p) => setPlan({ down: p.down ?? 0, term: p.term })} />
          ) : (
            <p className="neg-summary__empty">Escolha o carro ou informe o valor para simular.</p>
          )}
          <fieldset className="field">
            <legend className="field__label">Tem carro para dar na entrada?</legend>
            <div className="options">
              <Radio name={`${id}-trade`} checked={!hasTrade} onChange={() => setHasTrade(false)} label="Não" />
              <Radio name={`${id}-trade`} checked={hasTrade} onChange={() => setHasTrade(true)} label="Sim, quero avaliar" />
            </div>
          </fieldset>
        </Block>

        <Block n={3} title="Seu perfil">
          <Choice legend="Você trabalha como" name={`${id}-work`} list={WORK} value={work} onChange={setWork} />
          <Choice legend="Renda mensal" name={`${id}-income`} list={INCOME} value={income} onChange={setIncome} />
          <p className="field__hint">CPF e documentos só pelo WhatsApp, quando a gente for montar a ficha.</p>
        </Block>
      </div>

      <Ledger
        title="Sua simulação"
        lines={lines}
        resultLabel={`Parcela estimada · ${plan.term}x`}
        result={financed > 0 ? brl(parcel, { cents: true }) : null}
        pendingText={amount > 0 ? 'Sem parcelas: entrada cobre o valor' : 'Escolha o carro ou o valor'}
        note={fin.disclaimer}
        service={service}
        settings={settings}
        isReady={amount > 0}
        missing="Escolha um carro ou informe o valor."
        buildMessage={message}
      />
    </div>
  )
}

/* ------------------------------------------------------------- Peças */
function Block({ n, title, children }) {
  const id = useId()
  return (
    <Reveal as="section" className="neg-block" aria-labelledby={id}>
      <h2 id={id} className="neg-block__title display">
        <span className="num">{n}</span> {title}
      </h2>
      {children}
    </Reveal>
  )
}

function Radio({ name, checked, onChange, label }) {
  return (
    <label className="option">
      <input type="radio" name={name} checked={checked} onChange={onChange} />
      {label}
    </label>
  )
}

function Choice({ legend, name, list, value, onChange }) {
  return (
    <fieldset className="field">
      <legend className="field__label">{legend}</legend>
      <div className="options">
        {list.map((item) => (
          <Radio key={item} name={name} checked={value === item} onChange={() => onChange(item)} label={item} />
        ))}
      </div>
    </fieldset>
  )
}

function CarDetails({ car, setCar }) {
  const id = useId()
  const toggle = (c) =>
    setCar((s) => ({ ...s, conditions: s.conditions.includes(c) ? s.conditions.filter((x) => x !== c) : [...s.conditions, c] }))
  return (
    <>
      <div className="field">
        <label htmlFor={`${id}-km`}>Quilometragem</label>
        <input
          id={`${id}-km`}
          className="input"
          inputMode="numeric"
          placeholder="Ex.: 85.000"
          value={car.km ? Number(car.km).toLocaleString('pt-BR') : ''}
          onChange={(e) => setCar((s) => ({ ...s, km: e.target.value.replace(/\D/g, '').slice(0, 7) }))}
        />
      </div>
      <fieldset className="field">
        <legend className="field__label">Como ele está</legend>
        <div className="options">
          {CONDITIONS.map((c) => (
            <label key={c} className="option">
              <input type="checkbox" checked={car.conditions.includes(c)} onChange={() => toggle(c)} />
              {c}
            </label>
          ))}
        </div>
      </fieldset>
    </>
  )
}

/** Extrato lateral com o resultado, nome/cidade e o envio para o WhatsApp. */
function Ledger({ title, lines, resultLabel, result, pendingText, note, service, settings, isReady, missing, buildMessage }) {
  const id = useId()
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [tried, setTried] = useState(false)
  const [sentHref, setSentHref] = useState(null)
  const nameError = tried && !name.trim()
  const dataError = tried && !isReady

  const send = (e) => {
    e.preventDefault()
    setTried(true)
    if (!name.trim() || !isReady) return
    const who = `${name.trim()}${city.trim() ? `, de ${city.trim()}` : ''}`
    const body = [`Fala, Edinho! Sou ${who}. Montei pelo site uma proposta de ${service.label}:`, '', ...buildMessage().filter(Boolean)]
    const href = whatsappLink(body.join('\n'), settings.whatsapp)
    setSentHref(href)
    window.open(href, '_blank', 'noopener')
  }

  return (
    <aside className="neg-summary sdeal-ledger" aria-labelledby={`${id}-t`}>
      <p className="meta">Resumo</p>
      <h2 id={`${id}-t`} className="neg-summary__title display">
        {title}
      </h2>

      <div className="deal">
        <dl className="deal__lines">
          {lines.filter(Boolean).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className={`deal__result${result ? '' : ' is-pending'}`} aria-live="polite">
          <span className="deal__label">{resultLabel}</span>
          <strong className="deal__value">{result ?? pendingText}</strong>
        </div>
        {note && <p className="deal__note">{note}</p>}
      </div>

      <form className="sdeal-form" onSubmit={send} noValidate>
        <div className="field">
          <label htmlFor={`${id}-name`}>Seu nome</label>
          <input
            id={`${id}-name`}
            className="input"
            autoComplete="name"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={nameError || undefined}
            aria-describedby={nameError ? `${id}-name-err` : undefined}
          />
          {nameError && (
            <span id={`${id}-name-err`} className="field__error">
              Diz seu nome pra gente, bb.
            </span>
          )}
        </div>
        <div className="field">
          <label htmlFor={`${id}-city`}>Cidade (opcional)</label>
          <input id={`${id}-city`} className="input" autoComplete="address-level2" maxLength={60} value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
        {dataError && (
          <p className="field__error" role="alert">
            {missing}
          </p>
        )}
        <button type="submit" className="btn btn--accent sdeal-form__send">
          <WhatsIcon /> Enviar no WhatsApp
        </button>
        {sentHref ? (
          <p className="field__hint" role="status">
            Abrimos o WhatsApp com tudo preenchido. Não abriu?{' '}
            <a href={sentHref} target="_blank" rel="noreferrer">
              Toque aqui
            </a>
            .
          </p>
        ) : (
          <p className="field__hint">Te serve? Chama no zap: a mensagem vai pronta para {settings.phoneDisplay}.</p>
        )}
      </form>
    </aside>
  )
}
