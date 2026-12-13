import Logo from './Logo.jsx'
import Icon, { WhatsIcon } from './Icon.jsx'
import { Link } from '../lib/router.jsx'
import { whatsappLink } from '../config/site.js'
import './Footer.css'

/** "@edinhomotors" a partir da URL do perfil. */
const instagramHandle = (url) => {
  const m = String(url).match(/instagram\.com\/([^/?#]+)/i)
  return m ? `@${m[1]}` : 'Instagram'
}

export default function Footer({ settings, services, categories }) {
  const year = new Date().getFullYear()
  const { address, social } = settings
  const socials = [
    ['Instagram', social?.instagram],
    ['TikTok', social?.tiktok],
    ['Threads', social?.threads],
  ].filter(([, url]) => url)

  return (
    <footer id="contato" className="footer section--dark">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Logo image={settings.logo} name={settings.siteName} tone="light" />
          <p className="footer__slogan">{settings.slogan}</p>
          {social?.instagram && (
            <a href={social.instagram} className="footer__handle" target="_blank" rel="noreferrer">
              {instagramHandle(social.instagram)} · catireiro influencer
            </a>
          )}
          <a
            href={whatsappLink(`${settings.catchphrases?.hello ?? 'Olá'}! Vim pelo site da ${settings.siteName}.`, settings.whatsapp)}
            className="btn btn--whats"
            target="_blank"
            rel="noreferrer"
          >
            <WhatsIcon /> Mandar um “{(settings.catchphrases?.hello ?? 'olá').toLowerCase()}” no zap
          </a>
        </div>

        <div className="footer__col">
          <p className="footer__title">Estoque</p>
          <ul>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to={`/estoque?categoria=${c.slug}`}>{c.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col">
          <p className="footer__title">Serviços</p>
          <ul>
            {services.map((s) => (
              <li key={s.slug}>
                <Link to={`/servicos/${s.slug}`}>{s.title}</Link>
              </li>
            ))}
            <li>
              <Link to="/vendidos">Vendidos!</Link>
            </li>
          </ul>
        </div>

        <div className="footer__col">
          <p className="footer__title">Loja</p>
          <ul className="footer__contact">
            <li>
              <Icon name="pin" />
              <a href={address?.mapsUrl} target="_blank" rel="noreferrer">
                {address?.street}
                <br />
                {address?.city}/{address?.state}
              </a>
            </li>
            <li>
              <Icon name="clock" />
              <span>{settings.hours}</span>
            </li>
            <li>
              <Icon name="phone" />
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </li>
          </ul>
          {socials.length > 0 && (
            <ul className="footer__social">
              {socials.map(([label, url]) => (
                <li key={label}>
                  <a href={url} target="_blank" rel="noreferrer" className="chip">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>


      <div className="container footer__bottom">
        <p>
          © {year} {settings.siteName}. Fotos, preços e condições sujeitos a alteração sem aviso.
        </p>
        <button type="button" className="footer__top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          Voltar ao topo ↑
        </button>
      </div>
    </footer>
  )
}
