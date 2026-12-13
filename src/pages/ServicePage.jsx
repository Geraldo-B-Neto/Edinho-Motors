import { useEffect, useRef } from 'react'
import Icon from '../components/Icon.jsx'
import ServiceFaq from '../components/service/ServiceFaq.jsx'
import CtaBanner from '../components/CtaBanner.jsx'
import SplitText from '../components/motion/SplitText.jsx'
import Reveal from '../components/motion/Reveal.jsx'
import NotFound from './NotFound.jsx'
import { Link } from '../lib/router.jsx'
import { whatsappLink } from '../config/site.js'
import './ServicePage.css'

// Serviços com tela de negociação própria (/servicos/<slug>/negociacao).
const DEAL_PAGES = ['compramos-seu-carro', 'consignacao', 'financiamento']

export default function ServicePage({ slug, content }) {
  const { services, settings } = content
  const index = services.findIndex((s) => s.slug === slug)
  const service = services[index]

  useEffect(() => {
    if (service) document.title = `${service.title} | ${settings.siteName}`
  }, [service, settings.siteName])

  // No celular a faixa de serviços desliza: mostra o serviço atual centralizado.
  const tabsRef = useRef(null)
  useEffect(() => {
    const list = tabsRef.current
    const current = list?.querySelector('[aria-current="page"]')?.parentElement
    if (list && current && list.scrollWidth > list.clientWidth) {
      list.scrollLeft = current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2
    }
  }, [slug])

  if (!service) return <NotFound />
  const next = services[(index + 1) % services.length]

  return (
    <div key={slug}>
      <section className="svc-hero section--dark" aria-labelledby="svc-title">
        <div className="container">
          <Reveal as="nav" className="crumbs" aria-label="Você está em" variant="fade">
            <ol>
              <li>
                <Link to="/">Início</Link>
              </li>
              <li>
                <Link to="/#servicos">Serviços</Link>
              </li>
              <li aria-current="page">{service.title}</li>
            </ol>
          </Reveal>
          <nav className="svc-tabs" aria-label="Outros serviços">
            <ul ref={tabsRef}>
              {services.map((s) => (
                <li key={s.slug}>
                  <Link to={`/servicos/${s.slug}`} className="svc-tabs__link" aria-current={s.slug === service.slug ? 'page' : undefined}>
                    <Icon name={s.icon} />
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="svc-hero__grid">
            <div>
              <Reveal className="svc-hero__icon" variant="fade">
                <Icon name={service.icon} />
              </Reveal>
              <SplitText as="h1" id="svc-title" className="svc-hero__title display" text={service.title} mode="chars" stagger={0.03} />
            </div>
            <div className="svc-hero__side">
              <Reveal as="p" className="svc-hero__tagline" delay={0.2}>
                {service.tagline}
              </Reveal>
              <Reveal as="p" className="svc-hero__intro" delay={0.3}>
                {service.intro}
              </Reveal>
              <Reveal className="svc-hero__actions" delay={0.4}>
                {DEAL_PAGES.includes(service.slug) || service.slug === 'troca-e-catira' ? (
                  <Link to={DEAL_PAGES.includes(service.slug) ? `/servicos/${service.slug}/negociacao` : '/negociacao'} className="btn btn--accent">
                    Começar minha negociação
                  </Link>
                ) : (
                  <a
                    href={whatsappLink(`Fala, Edinho! Quero saber mais sobre ${service.title.toLowerCase()}.`, settings.whatsapp)}
                    className="btn btn--accent"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Chamar no zap
                  </a>
                )}
                <a href="#modalidades" className="btn btn--ghost">
                  Ver modalidades
                </a>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section id="modalidades" className="section" aria-labelledby="svc-mod-title">
        <div className="container">
          <header className="sec-head">
            <p className="eyebrow">Modalidades</p>
            <SplitText as="h2" id="svc-mod-title" className="sec-head__title display" text="Escolha o formato que serve para você" />
          </header>
          <ul className="svc-mods">
            {service.modalities.map((m, i) => (
              <Reveal as="li" key={m.name} className="svc-mod" delay={i * 0.08}>
                <span className="svc-mod__num num">0{i + 1}</span>
                <h3 className="svc-mod__name display">{m.name}</h3>
                <p className="svc-mod__desc">{m.description}</p>
                <ul className="svc-mod__features">
                  {m.features.map((f) => (
                    <li key={f}>
                      <Icon name="check" /> {f}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section svc-steps" aria-labelledby="svc-steps-title">
        <div className="container">
          <header className="sec-head">
            <p className="eyebrow">Passo a passo</p>
            <SplitText as="h2" id="svc-steps-title" className="sec-head__title display" text="Como funciona" />
          </header>
          <ol className="svc-steps__list">
            {service.steps.map((s, i) => (
              <Reveal as="li" key={s.title} className="svc-step" delay={i * 0.08}>
                <span className="svc-step__num display">{i + 1}</span>
                <h3 className="display">{s.title}</h3>
                <p>{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <ServiceFaq items={service.faq} />

      <CtaBanner id="cta-servico" title={service.ctaTitle} settings={settings} message={`Olá! Quero saber mais sobre ${service.title.toLowerCase()}.`} />

      <section className="svc-next" aria-label="Próximo serviço">
        <Link to={`/servicos/${next.slug}`} className="container svc-next__link">
          <span className="eyebrow">Próximo serviço</span>
          <span className="svc-next__title display">
            {next.title} <span aria-hidden="true">→</span>
          </span>
        </Link>
      </section>
    </div>
  )
}
