import { useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import CarouselArrows from './CarouselArrows.jsx'
import { imageUrl } from '../lib/sanityConfig.js'
import { useBodyLock } from '../hooks/useBodyLock.js'
import './Lightbox.css'

/** Visualizador em tela cheia. Renderizado no <body> para escapar de transforms. */
export default function Lightbox({ images, index, onClose, onChange }) {
  const open = index !== null
  const closeRef = useRef(null)
  const lastFocused = useRef(null)
  const total = images.length

  const prev = useCallback(() => onChange((index - 1 + total) % total), [index, total, onChange])
  const next = useCallback(() => onChange((index + 1) % total), [index, total, onChange])

  useBodyLock(open, onClose)

  useEffect(() => {
    if (!open) return
    lastFocused.current = document.activeElement
    closeRef.current?.focus()
    return () => lastFocused.current?.focus?.()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, prev, next])

  if (!open) return null
  const image = images[index]
  const src = imageUrl(image, { width: 2000 })

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Galeria de imagens">
      <button type="button" className="lightbox__backdrop" tabIndex={-1} aria-label="Fechar" onClick={onClose} />
      <figure className="lightbox__figure">
        {src ? <img key={src} src={src} alt={image?.alt ?? ''} /> : <div className="lightbox__empty" />}
        {image?.alt && <figcaption>{image.alt}</figcaption>}
      </figure>
      <div className="lightbox__bar">
        <p className="lightbox__count display">
          {index + 1}/{total}
        </p>
        {total > 1 && <CarouselArrows onPrev={prev} onNext={next} label="Navegar na galeria" />}
        <button ref={closeRef} type="button" className="lightbox__close" onClick={onClose} aria-label="Fechar galeria">
          <span />
          <span />
        </button>
      </div>
    </div>,
    document.body,
  )
}
