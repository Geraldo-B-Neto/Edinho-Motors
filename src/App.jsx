import { lazy, Suspense } from 'react'
import { useSiteContent } from './hooks/useSiteContent.js'
import { RouterProvider, matchRoute, useRouter } from './lib/router.jsx'
import { NegotiationProvider } from './context/NegotiationContext.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import WhatsFab from './components/WhatsFab.jsx'
import HomePage from './pages/HomePage.jsx'
import NotFound from './pages/NotFound.jsx'

// A home vai no pacote inicial; as outras páginas baixam sob demanda.
const StockPage = lazy(() => import('./pages/StockPage.jsx'))
const VehiclePage = lazy(() => import('./pages/VehiclePage.jsx'))
const NegotiationPage = lazy(() => import('./pages/NegotiationPage.jsx'))
const SoldPage = lazy(() => import('./pages/SoldPage.jsx'))
const SoldStoryPage = lazy(() => import('./pages/SoldStoryPage.jsx'))
const ServicePage = lazy(() => import('./pages/ServicePage.jsx'))
const ServiceDealPage = lazy(() => import('./pages/ServiceDealPage.jsx'))

function Routes({ content }) {
  const { path } = useRouter()
  const route = matchRoute(path)

  if (route.name === 'home') return <HomePage content={content} />
  if (route.name === 'stock') return <StockPage content={content} />
  if (route.name === 'vehicle') return <VehiclePage slug={route.slug} content={content} />
  if (route.name === 'negotiation') return <NegotiationPage step={route.step} content={content} />
  if (route.name === 'sold') return <SoldPage content={content} />
  if (route.name === 'story') return <SoldStoryPage slug={route.slug} content={content} />
  if (route.name === 'service-deal') return <ServiceDealPage slug={route.slug} content={content} />
  if (route.name === 'service') return <ServicePage slug={route.slug} content={content} />
  return <NotFound />
}

export default function App() {
  const { content } = useSiteContent()
  const { settings, services, categories } = content

  return (
    <RouterProvider>
      <NegotiationProvider>
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        <Header settings={settings} services={services} />
        <main id="conteudo">
          <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
            <Routes content={content} />
          </Suspense>
        </main>
        <Footer settings={settings} services={services} categories={categories} />
        <WhatsFab settings={settings} />
      </NegotiationProvider>
    </RouterProvider>
  )
}
