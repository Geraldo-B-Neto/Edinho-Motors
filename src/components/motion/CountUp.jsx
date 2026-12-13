import { useEffect, useRef, useState } from 'react'
import { useInView } from '../../hooks/useInView.js'
import { prefersReducedMotion } from '../../lib/motion.js'

/*
 * Conta o número do texto ao entrar na tela, preservando prefixo e sufixo
 * e o formato brasileiro: "25 ANOS", "+1.200", "98%", "4,9", "4x Vezes".
 */
function parse(text) {
  const m = /^([^\d]*)(\d[\d.]*(?:,\d+)?)(.*)$/s.exec(String(text ?? ''))
  if (!m) return null
  const [, prefix, raw, suffix] = m
  const decimals = raw.includes(',') ? raw.split(',')[1].length : 0
  const target = Number(raw.replace(/\./g, '').replace(',', '.'))
  return Number.isFinite(target) ? { prefix, suffix, target, decimals, grouped: raw.includes('.') } : null
}

const format = (n, { decimals, grouped }) =>
  n.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: grouped,
  })

export default function CountUp({ as: Tag = 'p', text, duration = 1600, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref)
  const parsed = parse(text)
  const [value, setValue] = useState(0)

  const target = parsed?.target
  useEffect(() => {
    if (target === undefined || !inView) return
    if (prefersReducedMotion()) {
      setValue(target)
      return
    }
    let raf
    const start = performance.now()
    const tick = (now) => {
      const k = Math.min(1, (now - start) / duration)
      setValue(target * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, inView, duration])

  if (!parsed) {
    return (
      <Tag ref={ref} className={className}>
        {text}
      </Tag>
    )
  }

  const shown = parsed.decimals ? value : Math.round(value)
  return (
    <Tag ref={ref} className={`count-up ${className}`.trim()}>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {parsed.prefix}
        {format(shown, parsed)}
        {parsed.suffix}
      </span>
    </Tag>
  )
}
