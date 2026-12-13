import { siteConfig } from '../config/site.js'
import { fallbackCategories, fallbackVehicles } from './vehiclesContent.js'
import { fallbackServices } from './servicesContent.js'
import { fallbackSold } from './soldContent.js'

/*
 * Conteúdo padrão do site. Dados da loja vêm de src/config/site.js;
 * textos da home ficam aqui. O Sanity sobrescreve campo a campo.
 */
const years = new Date().getFullYear() - siteConfig.foundedYear

export const fallbackSettings = {
  siteName: siteConfig.name,
  slogan: siteConfig.slogan,
  description: siteConfig.description,
  logo: null,

  heroEyebrow: `${siteConfig.catchphrases.hello} — compra, venda e troca (catira)`,
  heroTitle: siteConfig.slogan,
  heroLead: `Seu usado entra como parte do pagamento. Avaliamos pela FIPE e mostramos a volta na hora, por escrito. E ${siteConfig.catchphrases.onScreen.charAt(0).toLowerCase()}${siteConfig.catchphrases.onScreen.slice(1)}`,
  catchphrases: siteConfig.catchphrases,

  // Seção "O catireiro influencer" (PLACEHOLDERS marcados entre colchetes)
  influencer: {
    name: 'Edinho',
    role: 'Catireiro influencer',
    title: `${siteConfig.catchphrases.hello}. Eu sou o Edinho.`,
    bio: `Catireiro há ${years} anos. Cada carro que entra e sai da loja vira conteúdo: a avaliação, a conta da volta e a entrega da chave, tudo gravado e aberto pra quem acompanha. [SUA HISTÓRIA EM UMA FRASE: COMO COMEÇOU NA CATIRA]`,
    portrait: null, // foto do Edinho (Sanity ou { url, alt })
    stats: [
      { value: '24 mil', label: 'Seguidores' },
      { value: '+1.500', label: 'Catiras fechadas' },
      { value: '[N]', label: 'Vídeos publicados' }, // PLACEHOLDER
    ],
    feedTitle: 'A loja acontece na tela antes de acontecer no pátio.',
    reels: [
      // PLACEHOLDERS: troque pelos Reels de maior alcance (capa, link e views reais)
      { _key: 'r1', title: 'Entrou Gol 2014, saiu HR-V 2019', views: '[VIEWS]', url: null, cover: null },
      { _key: 'r2', title: 'A conta da volta, linha por linha', views: '[VIEWS]', url: null, cover: null },
      { _key: 'r3', title: 'Hilux virou Strada e o cliente recebeu', views: '[VIEWS]', url: null, cover: null },
      { _key: 'r4', title: 'Chegou no estoque: tour pelo Compass', views: '[VIEWS]', url: null, cover: null },
    ],
  },
  heroImage: null,

  highlights: [
    { _key: 'anos', value: `${years}`, label: 'anos no mercado de veículos' },
    { _key: 'negocios', value: '+1.500', label: 'negociações fechadas' }, // PLACEHOLDER
    { _key: 'avaliacao', value: '30 min', label: 'para avaliar seu carro' },
    { _key: 'seguidores', value: '24 mil', label: 'seguidores acompanhando o estoque' },
  ],

  steps: [
    { _key: '1', title: 'Mande os dados do seu carro', text: 'Marca, modelo, ano e km. Mostramos a referência FIPE na hora.' },
    { _key: '2', title: 'Receba a avaliação e a proposta', text: 'Valor da troca, volta e parcelas, tudo por escrito.' },
    { _key: '3', title: 'Saia de carro novo', text: 'Documentação e transferência por nossa conta.' },
  ],

  ctaTitle: 'Traga seu carro. A conta, a gente faz com você.',
  ctaLead: 'Avaliação em 30 minutos, referência FIPE na tela e volta para os dois lados: você paga ou você recebe.',
  ctaBenefits: ['Avaliação na hora', 'Aceitamos financiado', 'Transferência por nossa conta'],

  whatsapp: siteConfig.whatsapp,
  phoneDisplay: siteConfig.phoneDisplay,
  email: siteConfig.email,
  address: siteConfig.address,
  hours: siteConfig.hours,
  social: siteConfig.social,

  trade: siteConfig.trade,
  financing: siteConfig.financing,
}

export const fallbackTestimonials = [
  // FICTÍCIOS: substituir por avaliações reais, com autorização.
  { _id: 't1', name: 'Marcos A.', context: 'Trocou um Gol 2014 por um HR-V', rating: 5, text: 'Avaliaram meu carro na frente da FIPE, sem enrolação. Em dois dias eu estava de carro novo.' },
  { _id: 't2', name: 'Juliana R.', context: 'Primeiro carro, moto na troca', rating: 5, text: 'A moto virou a entrada. O Edinho explicou cada número da volta, coisa que nunca vi em loja.' },
  { _id: 't3', name: 'Seu Antônio', context: 'Hilux por Strada, recebeu a volta', rating: 5, text: 'Troquei por uma mais nova e ainda recebi a diferença no Pix. Negócio limpo.' },
  { _id: 't4', name: 'Transportes Silva', context: 'Renovação de frota', rating: 5, text: 'Trocamos o utilitário pelo caminhão sem parar as entregas. Atendimento de quem entende de catira.' },
]

export const fallbackContent = {
  settings: fallbackSettings,
  categories: fallbackCategories,
  vehicles: fallbackVehicles,
  services: fallbackServices,
  sold: fallbackSold,
  testimonials: fallbackTestimonials,
}
