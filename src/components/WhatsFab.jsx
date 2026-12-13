import { WhatsIcon } from './Icon.jsx'
import { whatsappLink } from '../config/site.js'
import { useRouter } from '../lib/router.jsx'
import './WhatsFab.css'

/** Botão flutuante do WhatsApp (some na negociação, que tem a própria barra). */
export default function WhatsFab({ settings }) {
  const { path } = useRouter()
  if (path.startsWith('/negociacao')) return null
  return (
    <a
      href={whatsappLink(`${settings.catchphrases?.hello ?? 'Olá'}! Vim pelo site da ${settings.siteName}.`, settings.whatsapp)}
      className="whats-fab"
      target="_blank"
      rel="noreferrer"
      aria-label="Falar no WhatsApp"
    >
      <WhatsIcon />
      <span className="whats-fab__label">{settings.catchphrases?.callZap ?? 'Chamar no WhatsApp'}</span>
    </a>
  )
}
