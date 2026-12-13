import { Fragment, useRef } from 'react'
import { useInView } from '../../hooks/useInView.js'
import './Motion.css'

/**
 * Divide o texto em palavras (ou letras) mascaradas que sobem ao entrar na tela.
 * O texto completo fica num span acessível; os fragmentos são aria-hidden.
 * Para reanimar quando o texto muda (carrosséis), passe uma `key` nova.
 */
export default function SplitText({
  as: Tag = 'span',
  text,
  mode = 'words',
  delay = 0,
  stagger,
  className = '',
  style,
  ...rest
}) {
  const ref = useRef(null)
  const inView = useInView(ref)
  const words = String(text ?? '').split(/\s+/).filter(Boolean)
  const step = stagger ?? (mode === 'chars' ? 0.022 : 0.05)
  let i = 0

  return (
    <Tag
      ref={ref}
      className={`split ${inView ? 'is-in' : ''} ${className}`.trim()}
      style={{ '--d': `${delay}s`, '--stagger': `${step}s`, ...style }}
      {...rest}
    >
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wi) => (
          <Fragment key={wi}>
            <span className="split__w">
              {mode === 'chars' ? (
                [...word].map((ch, ci) => (
                  <span key={ci} className="split__c" style={{ '--i': i++ }}>
                    {ch}
                  </span>
                ))
              ) : (
                <span className="split__c" style={{ '--i': i++ }}>
                  {word}
                </span>
              )}
            </span>
            {wi < words.length - 1 && ' '}
          </Fragment>
        ))}
      </span>
    </Tag>
  )
}
