import VehicleCard from '../vehicle/VehicleCard.jsx'
import SplitText from '../motion/SplitText.jsx'
import Reveal from '../motion/Reveal.jsx'
import { Link } from '../../lib/router.jsx'
import { whatsappLink } from '../../config/site.js'

/** Vitrine do estoque na home: destaques primeiro, depois os mais recentes. */
export default function StockPreview({ vehicles, settings }) {
  const available = vehicles.filter((v) => v.status !== 'vendido')
  const list = [
    ...available.filter((v) => v.featured),
    ...available.filter((v) => !v.featured).sort((a, b) => String(b.addedAt).localeCompare(String(a.addedAt))),
  ].slice(0, 3)
  const zap = settings?.catchphrases?.callZap

  return (
    <section id="estoque" className="stock-preview section" aria-labelledby="stock-preview-title">
      <div className="container">
        <header className="sec-head">
          <Reveal as="p" className="meta" variant="fade">
            01 — Estoque · {available.length} veículos
          </Reveal>
          <SplitText as="h2" id="stock-preview-title" className="sec-head__title display" text="Chegaram e já aceitam o seu na troca." />
          <Reveal className="stock-preview__aside" delay={0.2}>
            {zap && (
              <a
                href={whatsappLink(`${zap} Vi o estoque no site e quero saber mais.`, settings.whatsapp)}
                className="stock-preview__zap"
                target="_blank"
                rel="noreferrer"
              >
                {zap}
              </a>
            )}
            <Link to="/estoque" className="link-arrow">
              Ver todo o estoque
            </Link>
          </Reveal>
        </header>
        <div className="v-grid">
          {list.map((v, i) => (
            <VehicleCard key={v.slug} vehicle={v} delay={i * 0.07} />
          ))}
        </div>
      </div>
    </section>
  )
}
