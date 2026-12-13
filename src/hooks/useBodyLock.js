import { useEffect } from 'react'

/** Trava o scroll do body e fecha com Esc enquanto `active` for true. */
export function useBodyLock(active, onEscape) {
  useEffect(() => {
    if (!active) return
    document.body.classList.add('is-locked')
    const onKey = (e) => {
      if (e.key === 'Escape') onEscape?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.classList.remove('is-locked')
      window.removeEventListener('keydown', onKey)
    }
  }, [active, onEscape])
}
