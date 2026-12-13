import { useEffect, useState } from 'react'
import { prefersReducedMotion } from '../lib/motion.js'

/** true quando o elemento entra na viewport (por padrão, só uma vez). */
export function useInView(ref, { once = true, rootMargin = '0px 0px -12% 0px', threshold = 0.12 } = {}) {
  const [inView, setInView] = useState(prefersReducedMotion)

  useEffect(() => {
    const el = ref.current
    if (!el || (once && inView)) return
    if (!('IntersectionObserver' in window)) {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          if (once) io.disconnect()
        } else if (!once) {
          setInView(false)
        }
      },
      { rootMargin, threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, once, rootMargin, threshold, inView])

  return inView
}
