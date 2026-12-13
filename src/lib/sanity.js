import { createClient } from '@sanity/client'
import { fallbackContent } from './fallbackContent.js'
import { fallbackVehicles } from './vehiclesContent.js'
import { fallbackServices } from './servicesContent.js'
import { fallbackSold } from './soldContent.js'
import { projectId, dataset, apiVersion, isSanityConfigured } from './sanityConfig.js'

export const sanityClient = isSanityConfigured
  ? createClient({ projectId, dataset, apiVersion, useCdn: true, perspective: 'published' })
  : null

const img = `asset, hotspot, crop, alt`

export const SITE_CONTENT_QUERY = `{
  "settings": *[_type == "siteSettings"][0]{
    siteName, slogan, description, logo{${img}},
    heroEyebrow, heroTitle, heroImage{${img}},
    highlights[]{_key, value, label},
    steps[]{_key, title, text},
    ctaTitle, ctaLead, ctaBenefits,
    whatsapp, phoneDisplay, email,
    address{street, city, state, mapsUrl},
    hours,
    social{instagram, tiktok, threads},
    trade{fipeMinPct, fipeMaxPct, showFipeRange, disclaimer},
    financing{monthlyRate, terms, defaultTerm, minDownPct, disclaimer}
  },
  "categories": *[_type == "vehicleCategory" && defined(slug.current)] | order(order asc){
    "slug": slug.current, title, tagline, image{${img}}
  },
  "vehicles": *[_type == "vehicle" && defined(slug.current)] | order(featured desc, _createdAt desc){
    _id, "slug": slug.current,
    brand, model, version, yearFab, yearModel,
    "category": category->slug.current,
    km, transmission, fuel, color, doors, engine,
    price, promoPrice, sobConsulta, status, featured,
    acceptsTrade, acceptsFinancing, singleOwner, ipvaPaid, inspectionOk, dealerServiced, spareKey,
    plateEnd, options, description, video,
    images[]{${img}},
    "addedAt": coalesce(addedAt, _createdAt)
  },
  "services": *[_type == "service" && defined(slug.current)] | order(order asc){
    _id, "slug": slug.current, icon, title, tagline, intro,
    modalities[]{name, description, features}, steps[]{title, text},
    faq[]{_key, question, answer}, ctaTitle, image{${img}}
  },
  "sold": *[_type == "soldStory" && defined(slug.current)] | order(date desc){
    _id, "slug": slug.current, client, city, date, featured,
    entered{label, category, color, km}, left{label, category, color, km},
    direction, volta, days, evaluationMinutes, payment, rating, quote,
    image{${img}}, video, steps[]{title, text}
  },
  "testimonials": *[_type == "testimonial"] | order(order asc){
    _id, name, context, rating, text
  }
}`

/** Usa o valor do CMS só quando ele existe; caso contrário, mantém o padrão. */
function pick(value, fallback) {
  if (value === null || value === undefined || value === '') return fallback
  if (Array.isArray(value) && value.length === 0) return fallback
  return value
}

function mergeObject(remote, fallback) {
  if (!remote) return fallback
  const out = { ...fallback }
  for (const key of Object.keys(fallback)) {
    const fb = fallback[key]
    const isPlainObject = fb && typeof fb === 'object' && !Array.isArray(fb)
    out[key] = isPlainObject ? mergeObject(remote[key], fb) : pick(remote[key], fb)
  }
  return out
}

function emptyLike(sample) {
  return Object.fromEntries(Object.entries(sample).map(([k, val]) => [k, Array.isArray(val) ? [] : null]))
}

/*
 * Listas com slug: se o CMS tiver itens, usa SÓ eles (o estoque de exemplo some);
 * campos vazios caem no item de exemplo de mesmo slug, se existir.
 */
function mergeBySlug(remote, fallbackList) {
  if (!remote?.length) return fallbackList
  const keys = Object.assign({}, ...fallbackList.map(emptyLike))
  return remote.map((item) => {
    const base = fallbackList.find((f) => f.slug === item.slug) ?? keys
    return { ...mergeObject(item, base), _id: item._id }
  })
}

export function mergeWithFallback(data) {
  const fb = fallbackContent
  if (!data) return fb
  return {
    settings: mergeObject(data.settings, fb.settings),
    categories: pick(data.categories, fb.categories),
    vehicles: mergeBySlug(data.vehicles, fallbackVehicles),
    services: mergeBySlug(data.services, fallbackServices),
    sold: mergeBySlug(data.sold, fallbackSold),
    testimonials: pick(data.testimonials, fb.testimonials),
  }
}

export async function fetchSiteContent({ signal } = {}) {
  if (!sanityClient) return fallbackContent
  const data = await sanityClient.fetch(SITE_CONTENT_QUERY, {}, { signal })
  return mergeWithFallback(data)
}
