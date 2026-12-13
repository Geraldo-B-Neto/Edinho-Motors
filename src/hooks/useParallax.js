import { useEffect } from 'react'
import { prefersReducedMotion } from '../lib/motion.js'

/*
 * Motor de parallax único: um listener de scroll (via rAF) atualiza a
 * variável CSS --p de cada elemento registrado, de 1 (entrando por baixo)
 * a -1 (saindo por cima), 0 no centro da tela. O CSS decide o que mover,
 * sempre em um filho, para a medição não sofrer influência do transform.
 */
const elements = new Map() // elemento → nome da variável CSS
let frame = 0

function measure() {
  frame = 0
  const vh = window.innerHeight
  elements.forEach((name, el) => {
    const r = el.getBoundingClientRect()
    if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) return
    const p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)
    el.style.setProperty(name, Math.max(-1, Math.min(1, p)).toFixed(4))
  })
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(measure)
}

export function useParallax(ref, enabled = true, varName = '--p') {
  useEffect(() => {
    const el = ref.current
    if (!enabled || !el || prefersReducedMotion()) return

    if (elements.size === 0) {
      window.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('resize', schedule)
    }
    elements.set(el, varName)
    schedule()

    return () => {
      elements.delete(el)
      el.style.removeProperty(varName)
      if (elements.size === 0) {
        window.removeEventListener('scroll', schedule)
        window.removeEventListener('resize', schedule)
      }
    }
  }, [ref, enabled, varName])
}
