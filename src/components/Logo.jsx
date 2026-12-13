import { imageUrl } from '../lib/sanityConfig.js'

/*
 * Logo tipográfico em SVG (placeholder fácil de trocar).
 * Se um logo for cadastrado no Sanity, ele é usado no lugar.
 * As cores seguem os tokens: --ink/--on-dark no texto e --accent no detalhe.
 */
export default function Logo({ image, name = 'Edinho Motors', tone = 'dark' }) {
  const src = imageUrl(image, { width: 360 })
  if (src) return <img src={src} alt={name} className="logo-img" />

  const text = tone === 'light' ? 'var(--on-dark)' : 'var(--ink)'
  return (
    <svg viewBox="0 0 220 44" className="logo-svg" role="img" aria-label={name}>
      {/* velocímetro estilizado */}
      <path d="M6 32a16 16 0 0 1 32 0" fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" />
      <path d="M22 32l8-10" stroke={text} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="22" cy="32" r="3.2" fill={text} />
      <text x="48" y="25" fill={text} fontFamily="var(--font-display)" fontWeight="800" fontSize="21" letterSpacing="-0.5">
        EDINHO
      </text>
      <text x="49" y="40" fill="var(--accent)" fontFamily="var(--font-display)" fontWeight="700" fontSize="11.5" letterSpacing="5.2">
        MOTORS
      </text>
    </svg>
  )
}
