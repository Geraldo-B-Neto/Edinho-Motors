import { useCallback, useEffect, useState } from 'react'
import Logo from './Logo.jsx'
import Icon, { WhatsIcon } from './Icon.jsx'
import { Link, useRouter } from '../lib/router.jsx'
import { useBodyLock } from '../hooks/useBodyLock.js'
import { useScrollHeader } from '../hooks/useScrollHeader.js'
import { useNegotiation } from '../context/NegotiationContext.jsx'
import { whatsappLink } from '../config/site.js'
import './Header.css'

export default function Header({ settings, services }) {
  const links = [
    { to: '/estoque', label: 'Estoque' },
    { to: '/#servicos', label: 'Serviços', menu: true },
    { to: '/vendidos', label: 'Vendidos!' },
    { to: '/#edinho', label: 'O Edinho' },
    { to: '/#como-funciona', label: 'Como funciona' },
    { to: '#contato', label: 'Contato' },
  ]
  const [open, setOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(true)
  const close = useCallback(() => setOpen(false), [])
  const { scrolled, hidden } = useScrollHeader()
  const { path } = useRouter()
  const { active } = useNegotiation()
  useBodyLock(open, close)
  useEffect(close, [path, close])

  const whats = whatsappLink(`Olá! Vim pelo site da ${settings.siteName}.`, settings.whatsapp)

  return (
    <>
      <header className={['header', scrolled && 'is-scrolled', hidden && !open && 'is-hidden'].filter(Boolean).join(' ')}>
        <div className="container header__bar">
          <Link to="/" className="header__logo" aria-label={`${settings.siteName}: início`}>
            <Logo image={settings.logo} name={settings.siteName} />
          </Link>

          <nav className="header__nav" aria-label="Principal">
            <ul className="header__links">
              {links.map((link) => (
                <li key={link.label} className={link.menu ? 'has-menu' : undefined}>
                  <Link
                    to={link.to}
                    className="header__link"
                    aria-current={(link.menu && path.startsWith('/servicos')) || path === link.to || (link.to !== '/' && path.startsWith(link.to) && !link.to.includes('#')) ? 'page' : undefined}
                  >
                    {link.label}
                  </Link>
                  {link.menu && (
                    <div className="header__menu">
                      <ul>
                        {services.map((s) => (
                          <li key={s.slug}>
                            <Link to={`/servicos/${s.slug}`} className="header__menu-link">
                              <Icon name={s.icon} />
                              <span>
                                <strong>{s.title}</strong>
                                <small>{s.tagline}</small>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="header__actions">
            <a href={whats} className="header__whats" target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp">
              <WhatsIcon />
            </a>
            <Link to="/negociacao" className="btn btn--accent header__deal" aria-current={path.startsWith('/negociacao') ? 'page' : undefined}>
              <span className="header__deal-label">Avaliar minha troca</span>
              <span className="header__deal-short">Negociar</span>
              {active && <span className="header__dot" aria-label="(em andamento)" />}
            </Link>
            <button
              type="button"
              className={`header__burger ${open ? 'is-open' : ''}`}
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={open ? 'Fechar menu' : 'Abrir menu'}
              onClick={() => setOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div className={`drawer ${open ? 'is-open' : ''}`} aria-hidden={!open} inert={!open}>
        <button type="button" className="drawer__overlay" tabIndex={-1} aria-label="Fechar menu" onClick={close} />
        <nav id="menu-mobile" className="drawer__panel" aria-label="Menu">
          <ol className="drawer__list">
            {[{ to: '/', label: 'Início' }, ...links].map((link, i) =>
              link.menu ? (
                <li key={link.label} style={{ '--i': i }} className="drawer__group">
                  <button
                    type="button"
                    className="drawer__link drawer__toggle display"
                    aria-expanded={servicesOpen}
                    aria-controls="drawer-servicos"
                    onClick={() => setServicesOpen((v) => !v)}
                  >
                    {link.label}
                    <span className="drawer__count num">{services.length}</span>
                    <span className="drawer__chev" aria-hidden="true" />
                  </button>
                  <ul id="drawer-servicos" className="drawer__services" hidden={!servicesOpen}>
                    {services.map((s) => (
                      <li key={s.slug}>
                        <Link
                          to={`/servicos/${s.slug}`}
                          onClick={close}
                          className="drawer__service"
                          aria-current={path.startsWith(`/servicos/${s.slug}`) ? 'page' : undefined}
                        >
                          <span className="drawer__service-icon">
                            <Icon name={s.icon} />
                          </span>
                          <span>
                            <strong>{s.title}</strong>
                            <small>{s.tagline}</small>
                          </span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={link.label} style={{ '--i': i }}>
                  <Link to={link.to} className="drawer__link display" onClick={close}>
                    {link.label}
                  </Link>
                </li>
              ),
            )}
          </ol>
          <div className="drawer__actions">
            <Link to="/negociacao" className="btn btn--accent btn--block" onClick={close}>
              Minha negociação
            </Link>
            <a href={whats} className="btn btn--whats btn--block" target="_blank" rel="noreferrer">
              <WhatsIcon /> Chamar no WhatsApp
            </a>
          </div>
        </nav>
      </div>
    </>
  )
}
