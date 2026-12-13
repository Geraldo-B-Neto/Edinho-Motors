import { defineArrayMember, defineField, defineType } from 'sanity'
import { imageWithAlt } from './shared.js'

/*
 * Tudo aqui é opcional: o que ficar vazio usa o padrão de src/config/site.js.
 */
export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Configurações do site',
  type: 'document',
  groups: [
    { name: 'geral', title: 'Geral', default: true },
    { name: 'home', title: 'Home' },
    { name: 'contato', title: 'Contato' },
    { name: 'negociacao', title: 'Troca e financiamento' },
  ],
  fields: [
    defineField({ name: 'siteName', title: 'Nome da loja', type: 'string', group: 'geral' }),
    defineField({ name: 'slogan', title: 'Slogan', type: 'string', group: 'geral' }),
    defineField({ name: 'description', title: 'Descrição curta', type: 'text', rows: 3, group: 'geral' }),
    { ...imageWithAlt('logo', 'Logo (opcional; sem ela, usa o logotipo tipográfico)'), group: 'geral' },

    defineField({ name: 'heroEyebrow', title: 'Hero: linha de cima', type: 'string', group: 'home' }),
    defineField({ name: 'heroTitle', title: 'Hero: título', type: 'string', group: 'home' }),
    { ...imageWithAlt('heroImage', 'Hero: foto do pátio'), group: 'home' },
    defineField({
      name: 'highlights',
      title: 'Números em destaque',
      type: 'array',
      group: 'home',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'value', title: 'Número', type: 'string', description: 'Ex.: +1.500' }),
            defineField({ name: 'label', title: 'Legenda', type: 'string' }),
          ],
          preview: { select: { title: 'value', subtitle: 'label' } },
        }),
      ],
      validation: (r) => r.max(4),
    }),
    defineField({
      name: 'steps',
      title: 'Como funciona (3 passos)',
      type: 'array',
      group: 'home',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'title', title: 'Título', type: 'string' }),
            defineField({ name: 'text', title: 'Texto', type: 'text', rows: 2 }),
          ],
        }),
      ],
      validation: (r) => r.max(3),
    }),
    defineField({ name: 'ctaTitle', title: 'CTA final: título', type: 'string', group: 'home' }),
    defineField({ name: 'ctaLead', title: 'CTA final: texto', type: 'text', rows: 2, group: 'home' }),
    defineField({ name: 'ctaBenefits', title: 'CTA final: benefícios', type: 'array', of: [{ type: 'string' }], group: 'home' }),

    defineField({
      name: 'whatsapp',
      title: 'WhatsApp (só números, com 55 e DDD)',
      type: 'string',
      group: 'contato',
      validation: (r) => r.regex(/^55\d{10,11}$/, { name: 'número com 55 + DDD' }),
    }),
    defineField({ name: 'phoneDisplay', title: 'Telefone como aparece no site', type: 'string', group: 'contato' }),
    defineField({ name: 'email', title: 'E-mail', type: 'string', group: 'contato' }),
    defineField({
      name: 'address',
      title: 'Endereço',
      type: 'object',
      group: 'contato',
      fields: [
        defineField({ name: 'street', title: 'Rua e número', type: 'string' }),
        defineField({ name: 'city', title: 'Cidade', type: 'string' }),
        defineField({ name: 'state', title: 'UF', type: 'string' }),
        defineField({ name: 'mapsUrl', title: 'Link do Google Maps', type: 'url' }),
      ],
    }),
    defineField({ name: 'hours', title: 'Horário de atendimento', type: 'string', group: 'contato' }),
    defineField({
      name: 'social',
      title: 'Redes sociais',
      type: 'object',
      group: 'contato',
      fields: [
        defineField({ name: 'instagram', type: 'url' }),
        defineField({ name: 'tiktok', type: 'url' }),
        defineField({ name: 'threads', type: 'url' }),
      ],
    }),

    defineField({
      name: 'trade',
      title: 'Avaliação do usado na troca',
      type: 'object',
      group: 'negociacao',
      fields: [
        defineField({
          name: 'fipeMinPct',
          title: 'Faixa mínima (% da FIPE, em decimal)',
          type: 'number',
          description: '0.75 = 75% da tabela FIPE',
          validation: (r) => r.min(0.3).max(1),
        }),
        defineField({
          name: 'fipeMaxPct',
          title: 'Faixa máxima (% da FIPE, em decimal)',
          type: 'number',
          description: '0.85 = 85% da tabela FIPE',
          validation: (r) => r.min(0.3).max(1.1),
        }),
        defineField({ name: 'showFipeRange', title: 'Mostrar a faixa estimada para o cliente', type: 'boolean' }),
        defineField({ name: 'disclaimer', title: 'Aviso', type: 'string', description: 'Ex.: valor sujeito à avaliação presencial' }),
      ],
    }),
    defineField({
      name: 'financing',
      title: 'Simulador de financiamento',
      type: 'object',
      group: 'negociacao',
      fields: [
        defineField({ name: 'monthlyRate', title: 'Taxa ao mês (decimal)', type: 'number', description: '0.0189 = 1,89% a.m.' }),
        defineField({ name: 'terms', title: 'Prazos (meses)', type: 'array', of: [{ type: 'number' }] }),
        defineField({ name: 'defaultTerm', title: 'Prazo padrão', type: 'number' }),
        defineField({ name: 'minDownPct', title: 'Entrada mínima (decimal)', type: 'number', description: '0.2 = 20%' }),
        defineField({ name: 'disclaimer', title: 'Aviso', type: 'text', rows: 2 }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: 'Configurações do site' }) },
})
