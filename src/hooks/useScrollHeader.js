import { useEffect, useState } from 'react'

/** Estado do header: `scrolled` (saiu do topo) e `hidden` (rolando para baixo). */
export function useScrollHeader({ threshold = 140 } = {}) {
  const [state, setState] = useState({ scrolled: false, hidden: false })

  useEffect(() => {
    let lastY = window.scrollY
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      const delta = y - lastY
      if (Math.abs(delta) < 4) return
      setState({ scrolled: y > 8, hidden: y > threshold && delta > 0 })
      lastY = y
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [threshold])

  return state
}
