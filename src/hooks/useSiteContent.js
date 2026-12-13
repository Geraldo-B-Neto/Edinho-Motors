import { useEffect, useState } from 'react'
import { isSanityConfigured } from '../lib/sanityConfig.js'
import { fallbackContent } from '../lib/fallbackContent.js'

/**
 * Busca o conteúdo do site no Sanity. Começa com o conteúdo padrão,
 * então a página nunca fica vazia: os placeholders #D9D9D9 e os textos
 * padrão permanecem até (e se) o CMS responder.
 */
export function useSiteContent() {
  const [content, setContent] = useState(fallbackContent)
  const [status, setStatus] = useState(isSanityConfigured ? 'loading' : 'fallback')

  useEffect(() => {
    if (!isSanityConfigured) return
    const controller = new AbortController()

    // o cliente do Sanity vem num pedaço separado, baixado só aqui
    import('../lib/sanity.js')
      .then(({ fetchSiteContent }) => fetchSiteContent({ signal: controller.signal }))
      .then((data) => {
        setContent(data)
        setStatus('ready')
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        console.error('[sanity] Falha ao carregar conteúdo, usando fallback.', err)
        setStatus('error')
      })

    return () => controller.abort()
  }, [])

  return { content, status }
}
