/*
 * Produtos vistos por último, salvos no navegador (mais recente primeiro).
 * Alimenta a seção "Vistos por último" do carrinho.
 */
const KEY = 'universal:vistos'
const MAX = 8

export function getRecentlyViewed() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(list) ? list.filter((s) => typeof s === 'string') : []
  } catch {
    return []
  }
}

export function markViewed(slug) {
  const list = [slug, ...getRecentlyViewed().filter((s) => s !== slug)].slice(0, MAX)
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // navegador sem storage (modo privado restrito): só não guarda o histórico
  }
}
