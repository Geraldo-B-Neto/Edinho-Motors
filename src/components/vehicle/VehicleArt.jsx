import { useId } from 'react'

/*
 * Ilustração lateral da carroceria, usada quando o veículo ainda não tem foto.
 * A carroceria ganha a cor cadastrada do veículo.
 */
const COLORS = {
  branco: '#f4f5f7',
  prata: '#c3c9d2',
  preto: '#1d2433',
  cinza: '#7c8594',
  vermelho: '#c9302c',
  azul: '#2453c9',
  verde: '#2f7d4f',
  amarelo: '#e8b417',
  marrom: '#7a5236',
  bege: '#d8c7a6',
  laranja: '#f07a2a',
}

export const colorHex = (name) => COLORS[String(name ?? '').toLowerCase().split(' ')[0]] ?? '#9aa3b2'

const SHAPES = {
  hatch: {
    body: 'M52 148 L52 118 Q54 104 72 101 L118 95 L156 66 Q164 60 178 60 L268 60 Q290 60 300 74 L328 108 Q334 116 334 126 L334 148 Z',
    glass: 'M128 96 L162 70 Q168 66 178 66 L262 66 Q280 66 288 78 L304 96 Z',
    pillar: 'M214 66 L214 96',
    wheels: [110, 280],
    r: 24,
  },
  sedan: {
    body: 'M26 148 L26 122 Q28 108 46 105 L104 98 L146 68 Q154 62 168 62 L248 62 Q262 62 272 70 L304 98 L356 104 Q374 107 374 124 L374 148 Z',
    glass: 'M114 98 L150 72 Q156 68 166 68 L246 68 Q258 68 266 76 L290 98 Z',
    pillar: 'M204 68 L204 98',
    wheels: [96, 304],
    r: 24,
  },
  suv: {
    body: 'M30 148 L30 108 Q32 96 50 93 L100 88 L134 56 Q142 50 156 50 L322 50 Q340 50 348 64 L364 98 Q370 108 370 120 L370 148 Z',
    glass: 'M110 88 L140 58 Q146 56 156 56 L316 56 Q330 56 336 66 L348 88 Z',
    pillar: 'M230 56 L230 88',
    wheels: [102, 300],
    r: 28,
  },
  picape: {
    body: 'M22 148 L22 112 Q24 98 42 96 L92 92 L122 60 Q128 54 142 54 L214 54 Q226 54 229 66 L233 100 L378 100 L378 148 Z',
    glass: 'M102 92 L128 62 Q132 60 140 60 L212 60 Q220 60 222 68 L224 92 Z',
    pillar: 'M170 60 L170 92',
    extra: 'M240 100 L240 146',
    wheels: [92, 318],
    r: 27,
  },
  minivan: {
    body: 'M28 148 L28 110 Q30 98 46 95 L78 92 L124 54 Q132 48 148 48 L340 48 Q360 48 364 66 L370 148 Z',
    glass: 'M92 92 L130 58 Q136 54 148 54 L338 54 Q352 54 356 68 L358 92 Z',
    pillar: 'M200 54 L200 92 M280 54 L280 92',
    wheels: [96, 308],
    r: 25,
  },
  utilitarios: {
    body: 'M20 150 L20 86 Q20 62 44 60 L96 60 Q110 60 112 74 L116 150 Z',
    glass: 'M30 68 L94 68 Q102 68 103 78 L104 100 L30 100 Z',
    box: 'M122 30 L386 30 L386 142 L122 142 Z',
    wheels: [68, 262, 330],
    r: 24,
  },
}

export default function VehicleArt({ category = 'hatch', color, tone = 'light', className = '' }) {
  const uid = useId().replace(/:/g, '')
  const fill = colorHex(color)
  const bgA = tone === 'dark' ? '#1a2336' : '#eef1f5'
  const bgB = tone === 'dark' ? '#111315' : '#e4e1d9'
  const tire = '#141a26'
  const rim = '#aab2bf'

  const bg = (
    <>
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={bgA} />
          <stop offset="1" stopColor={bgB} />
        </linearGradient>
        <linearGradient id={`shine-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill={`url(#bg-${uid})`} />
      <ellipse cx="200" cy="176" rx="176" ry="9" fill="#000" opacity={tone === 'dark' ? 0.45 : 0.12} />
    </>
  )

  const wheel = (x, r, key) => (
    <g key={key}>
      <circle cx={x} cy={176 - r} r={r} fill={tire} />
      <circle cx={x} cy={176 - r} r={r * 0.52} fill={rim} />
      <circle cx={x} cy={176 - r} r={r * 0.16} fill={tire} />
    </g>
  )

  if (category === 'motos') {
    return (
      <svg viewBox="0 0 400 200" className={`vehicle-art ${className}`.trim()} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        {bg}
        <g fill="none" stroke={tire} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="112" cy="136" r="36" strokeWidth="11" />
          <circle cx="292" cy="136" r="36" strokeWidth="11" />
          <path d="M112 136 L168 100 L240 104 L292 136" strokeWidth="6" />
          <path d="M150 64 L174 104" strokeWidth="6" />
          <path d="M138 60 L160 66" strokeWidth="6" />
        </g>
        <circle cx="112" cy="136" r="12" fill={rim} />
        <circle cx="292" cy="136" r="12" fill={rim} />
        <path d="M168 96 Q188 74 232 84 L244 102 L172 104 Z" fill={fill} stroke="#00000022" />
        <path d="M232 86 L288 90 Q296 93 290 100 L244 102 Z" fill={tire} />
        <path d="M196 104 L240 104 L232 126 L204 126 Z" fill="#5b6474" />
        <circle cx="146" cy="80" r="7" fill="#ffd37a" />
      </svg>
    )
  }

  const s = SHAPES[category] ?? SHAPES.hatch
  return (
    <svg viewBox="0 0 400 200" className={`vehicle-art ${className}`.trim()} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      {bg}
      {s.box && <path d={s.box} fill="#f7f8fa" stroke="#c9cfd8" strokeWidth="2" />}
      <path d={s.body} fill={fill} stroke="#0000001f" strokeWidth="1.5" strokeLinejoin="round" />
      <path d={s.body} fill={`url(#shine-${uid})`} />
      <path d={s.glass} fill="#1b2438" opacity="0.88" />
      {s.pillar && <path d={s.pillar} stroke={fill} strokeWidth="6" />}
      {s.extra && <path d={s.extra} stroke="#0000002a" strokeWidth="2" />}
      {/* faróis */}
      <rect x={Number(s.body.slice(1).split(' ')[0]) - 3} y="112" width="10" height="7" rx="3" fill="#ffd37a" />
      {s.wheels.map((x, i) => wheel(x, s.r, i))}
    </svg>
  )
}
