import { useCallback, useEffect, useState } from 'react'

/** Índice circular para os carrosséis (categorias e depoimentos). */
export function useCarousel(length) {
  const [index, setIndex] = useState(0)

  // Se o CMS trouxer menos itens que o fallback, mantém o índice válido.
  useEffect(() => {
    if (index >= length) setIndex(0)
  }, [index, length])

  const next = useCallback(() => setIndex((i) => (i + 1) % Math.max(length, 1)), [length])
  const prev = useCallback(() => setIndex((i) => (i - 1 + length) % Math.max(length, 1)), [length])

  return { index: Math.min(index, Math.max(length - 1, 0)), next, prev }
}
