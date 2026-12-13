import { createImageUrlBuilder } from '@sanity/image-url'

/*
 * Parte leve da integração com o Sanity: configuração e URLs de imagem.
 * O cliente e a query (lib/sanity.js) só são baixados quando o CMS está
 * configurado, via import() em useSiteContent.
 */
export const projectId = import.meta.env.VITE_SANITY_PROJECT_ID
export const dataset = import.meta.env.VITE_SANITY_DATASET || 'production'
export const apiVersion = import.meta.env.VITE_SANITY_API_VERSION || '2025-01-01'

export const isSanityConfigured = Boolean(projectId)

const builder = isSanityConfigured ? createImageUrlBuilder({ projectId, dataset }) : null

/**
 * Gera a URL de uma imagem do Sanity. Aceita também uma string (URL pronta).
 * Retorna null quando não há imagem, para o componente exibir o placeholder.
 */
export function imageUrl(source, { width = 1200, height } = {}) {
  if (!source) return null
  if (typeof source === 'string') return source
  if (source.url) return source.url // imagem local do fallback: { url, alt, position }
  if (!builder || !source.asset) return null
  let img = builder.image(source).width(width).auto('format').quality(80)
  if (height) img = img.height(height).fit('crop')
  return img.url()
}
