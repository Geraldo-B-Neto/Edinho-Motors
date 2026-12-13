import { useEffect } from 'react'
import Hero from '../components/home/Hero.jsx'
import StockPreview from '../components/home/StockPreview.jsx'
import CatiraCalculator from '../components/home/CatiraCalculator.jsx'
import Influencer from '../components/home/Influencer.jsx'
import ServicesGrid from '../components/home/ServicesGrid.jsx'
import Highlights from '../components/home/Highlights.jsx'
import SoldTeaser from '../components/home/SoldTeaser.jsx'
import Testimonials from '../components/home/Testimonials.jsx'
import ProcessSteps from '../components/home/ProcessSteps.jsx'
import CtaBanner from '../components/CtaBanner.jsx'
import '../components/vehicle/VehicleCard.css'
import '../components/negotiation/Negotiation.css'

export default function HomePage({ content }) {
  const { settings, vehicles, categories, sold, testimonials, services } = content

  useEffect(() => {
    document.title = `${settings.siteName} | Compra, venda e troca de veículos`
  }, [settings.siteName])

  return (
    <>
      <Hero settings={settings} vehicles={vehicles} categories={categories} />
      <ServicesGrid services={services} />
      <Highlights items={settings.highlights} />
      <StockPreview vehicles={vehicles} settings={settings} />
      <CatiraCalculator vehicles={vehicles} settings={settings} />
      <SoldTeaser sold={sold} />
      <Influencer settings={settings} />
      <ProcessSteps steps={settings.steps} />
      <Testimonials testimonials={testimonials} />
      <CtaBanner settings={settings} />
    </>
  )
}
