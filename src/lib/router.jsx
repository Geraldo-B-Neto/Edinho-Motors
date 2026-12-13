import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState } from 'react'

/*
 * Roteador mínimo sobre a History API: rotas por pathname, âncoras (#secao)
 * com rolagem suave e volta ao topo ao trocar de página. Sem dependências.
 */
const RouterContext = createContext(null)

const readLocation = () => ({
  path: window.location.pathname,
  search: window.location.search,
  hash: window.location.hash,
})

function scrollToHash(hash, smooth) {
  const el = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
  if (!el) return false
  el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
  return true
}

export function RouterProvider({ children }) {
  const [location, setLocation] = useState(readLocation)

  useEffect(() => {
    const onPop = () => setLocation(readLocation())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // Nova página: vai para a âncora (se houver) ou para o topo.
  useLayoutEffect(() => {
    if (location.hash) {
      // espera a página nova renderizar antes de procurar a âncora
      requestAnimationFrame(() => scrollToHash(location.hash, false) || window.scrollTo(0, 0))
    } else {
      window.scrollTo(0, 0)
    }
    // só reage à troca de página; âncoras na mesma página são tratadas em navigate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.path])

  const navigate = useCallback((to) => {
    const url = new URL(to, window.location.href)
    const samePage = url.pathname === window.location.pathname
    window.history.pushState({}, '', url)
    if (samePage && url.hash) {
      scrollToHash(url.hash, true)
    }
    setLocation({ path: url.pathname, search: url.search, hash: url.hash })
  }, [])

  /** Atualiza a query string sem criar entrada no histórico (filtros do catálogo). */
  const replaceSearch = useCallback((params) => {
    const url = new URL(window.location.href)
    url.search = ''
    Object.entries(params).forEach(([k, val]) => val && url.searchParams.set(k, val))
    window.history.replaceState({}, '', url)
    setLocation((l) => ({ ...l, search: url.search }))
  }, [])

  return <RouterContext.Provider value={{ ...location, navigate, replaceSearch }}>{children}</RouterContext.Provider>
}

export function useRouter() {
  return useContext(RouterContext)
}

/** <a> que navega sem recarregar. Cliques com Ctrl/Cmd/meio continuam nativos. */
export function Link({ to, onClick, children, ...rest }) {
  const { navigate } = useRouter()

  const handleClick = (e) => {
    onClick?.(e)
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === '_blank'
    ) {
      return
    }
    e.preventDefault()
    navigate(to)
  }

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  )
}

/** Casa o pathname atual com as rotas do site. */
export function matchRoute(path) {
  const clean = path.replace(/\/+$/, '') || '/'
  if (clean === '/') return { name: 'home' }
  if (clean === '/estoque') return { name: 'stock' }
  const vehicle = /^\/estoque\/([\w-]+)$/.exec(clean)
  if (vehicle) return { name: 'vehicle', slug: vehicle[1] }
  if (clean === '/negociacao') return { name: 'negotiation', step: 'negocio' }
  if (clean === '/negociacao/contato') return { name: 'negotiation', step: 'contato' }
  if (clean === '/vendidos') return { name: 'sold' }
  const story = /^\/vendidos\/([\w-]+)$/.exec(clean)
  if (story) return { name: 'story', slug: story[1] }
  const serviceDeal = /^\/servicos\/([\w-]+)\/negociacao$/.exec(clean)
  if (serviceDeal) return { name: 'service-deal', slug: serviceDeal[1] }
  const service = /^\/servicos\/([\w-]+)$/.exec(clean)
  if (service) return { name: 'service', slug: service[1] }
  return { name: 'not-found' }
}
