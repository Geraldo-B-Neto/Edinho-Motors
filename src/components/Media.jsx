import { useRef } from 'react'
import { imageUrl } from '../lib/sanityConfig.js'
import { useInView } from '../hooks/useInView.js'
import { useParallax } from '../hooks/useParallax.js'

/**
 * Bloco de mídia: imagem do Sanity, imagem local ({ url, alt, position })
 * ou, sem imagem, o `fallback` (ex.: ilustração da carroceria).
 * - reveal: entra com cortina (clip-path) ao aparecer na tela
 * - parallax: a imagem desliza dentro da moldura conforme o scroll
 */
export default function Media({
  image,
  alt = '',
  ratio,
  width = 1200,
  className = '',
  style,
  priority = false,
  reveal = true,
  parallax = false,
  delay = 0,
  fallback = null,
}) {
  const ref = useRef(null)
  const inView = useInView(ref)
  useParallax(ref, parallax)

  const src = imageUrl(image, { width })
  const label = image?.alt || alt
  const classes = [
    'media',
    reveal && 'media--reveal',
    reveal && inView && 'is-in',
    parallax && 'media--parallax',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      ref={ref}
      className={classes}
      style={{ ...(ratio ? { aspectRatio: ratio } : null), '--d': `${delay}s`, ...style }}
      role={src || fallback ? undefined : 'presentation'}
    >
      {src && (
        <img
          key={src}
          src={src}
          alt={label}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : undefined}
          style={image?.position ? { objectPosition: image.position } : undefined}
        />
      )}
      {!src && fallback && <div className="media__fallback">{fallback}</div>}
    </div>
  )
}
