/*
 * ============================================================
 *  CONFIGURAÇÃO CENTRAL DA LOJA
 *  Troque aqui nome, contatos, endereço e regras de negociação.
 *  Cores e fontes ficam em src/styles/tokens.css.
 *  Tudo o que for preenchido no Sanity (Configurações do site)
 *  tem prioridade sobre estes valores.
 * ============================================================
 */
export const siteConfig = {
  // ---------- Marca ----------
  name: 'Edinho Motors',
  shortName: 'EDINHO MOTORS',
  slogan: 'Não vendo sonhos, mas ajudo a realizá-los.',

  // ---------- Jargões do Edinho (aparecem pelo site) ----------
  catchphrases: {
    hello: 'Fala bb',
    onScreen: 'Se eu tooh na tela, eéhh venda, bb.',
    callZap: 'Te serve? Chama no zap.',
    catira: 'Chama que dá catira, bb.',
  },
  description: 'Compra, venda e troca de veículos. Seu usado vale na troca e a gente calcula a volta na hora.',
  foundedYear: 2012, // PLACEHOLDER: ano de abertura (usado em "anos de mercado")

  // ---------- Contato (PLACEHOLDERS: dados fictícios) ----------
  whatsapp: '5500900000000', // só números: 55 + DDD + número
  phoneDisplay: '(00) 90000-0000',
  email: 'contato@edinhomotors.com.br',
  address: {
    street: 'Av. Exemplo, 1000 — Centro',
    city: 'Sua Cidade',
    state: 'UF',
    mapsUrl: 'https://maps.google.com/?q=Edinho+Motors',
  },
  hours: 'Seg. a sex. 8h–18h · Sáb. 8h–13h',
  social: {
    instagram: 'https://www.instagram.com/edinhomotors/',
    tiktok: 'https://www.tiktok.com/@edinhomotors',
    threads: 'https://www.threads.net/@edinhomotors',
  },

  // ---------- Troca / catira ----------
  trade: {
    // Faixa de referência sobre a tabela FIPE para o carro do cliente (repasse/troca).
    fipeMinPct: 0.75,
    fipeMaxPct: 0.85,
    showFipeRange: true,
    disclaimer: 'Valor de referência. Sujeito à avaliação presencial do veículo.',
  },

  // ---------- Financiamento (simulação) ----------
  financing: {
    monthlyRate: 0.0189, // 1,89% a.m. (exemplo)
    terms: [12, 24, 36, 48, 60],
    defaultTerm: 48,
    minDownPct: 0.2, // entrada mínima sugerida: 20%
    disclaimer: 'Simulação ilustrativa. Taxa, prazo e aprovação dependem da análise de crédito.',
  },

  // ---------- Integrações ----------
  fipeApiBase: 'https://parallelum.com.br/fipe/api/v1', // API pública da tabela FIPE (500 consultas/dia por IP)

  // Similares: mesma categoria e preço até ±20%
  similarPriceRange: 0.2,
}

/** Link do WhatsApp com mensagem pronta. */
export function whatsappLink(message = '', number = siteConfig.whatsapp) {
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${number}${text}`
}
