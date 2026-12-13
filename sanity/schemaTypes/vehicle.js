import { defineArrayMember, defineField, defineType } from 'sanity'
import { COLOR_OPTIONS } from './shared.js'

const year = (name, title) =>
  defineField({ name, title, type: 'number', group: 'dados', validation: (r) => r.required().min(1950).max(new Date().getFullYear() + 1) })

const flag = (name, title) => defineField({ name, title, type: 'boolean', group: 'condicoes', initialValue: false })

export const vehicle = defineType({
  name: 'vehicle',
  title: 'Veículo do estoque',
  type: 'document',
  groups: [
    { name: 'dados', title: 'Dados', default: true },
    { name: 'preco', title: 'Preço e status' },
    { name: 'condicoes', title: 'Condições' },
    { name: 'midia', title: 'Fotos e vídeo' },
  ],
  fields: [
    defineField({ name: 'brand', title: 'Marca', type: 'string', group: 'dados', validation: (r) => r.required() }),
    defineField({ name: 'model', title: 'Modelo', type: 'string', group: 'dados', validation: (r) => r.required() }),
    defineField({ name: 'version', title: 'Versão', type: 'string', group: 'dados', description: 'Ex.: 1.0 LTZ Turbo' }),
    defineField({
      name: 'slug',
      title: 'Slug (endereço da página)',
      type: 'slug',
      group: 'dados',
      options: {
        source: (doc) => [doc.brand, doc.model, doc.version, doc.yearModel].filter(Boolean).join(' '),
      },
      validation: (r) => r.required(),
    }),
    year('yearFab', 'Ano de fabricação'),
    year('yearModel', 'Ano do modelo'),
    defineField({
      name: 'category',
      title: 'Categoria',
      type: 'reference',
      to: [{ type: 'vehicleCategory' }],
      group: 'dados',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'km', title: 'Quilometragem', type: 'number', group: 'dados', validation: (r) => r.min(0) }),
    defineField({
      name: 'transmission',
      title: 'Câmbio',
      type: 'string',
      group: 'dados',
      options: { list: ['Manual', 'Automático', 'CVT', 'Automatizado'] },
    }),
    defineField({
      name: 'fuel',
      title: 'Combustível',
      type: 'string',
      group: 'dados',
      options: { list: ['Flex', 'Gasolina', 'Diesel', 'Elétrico', 'Híbrido'] },
    }),
    defineField({ name: 'color', title: 'Cor', type: 'string', group: 'dados', options: { list: COLOR_OPTIONS } }),
    defineField({ name: 'doors', title: 'Portas', type: 'number', group: 'dados' }),
    defineField({ name: 'engine', title: 'Motor', type: 'string', group: 'dados', description: 'Ex.: 1.0 Turbo, 2.8 Diesel, 160cc' }),
    defineField({ name: 'plateEnd', title: 'Final da placa', type: 'string', group: 'dados', validation: (r) => r.max(1) }),
    defineField({ name: 'options', title: 'Opcionais', type: 'array', of: [{ type: 'string' }], group: 'dados', options: { layout: 'tags' } }),
    defineField({ name: 'description', title: 'Descrição', type: 'text', rows: 4, group: 'dados' }),

    defineField({ name: 'price', title: 'Preço (R$)', type: 'number', group: 'preco', validation: (r) => r.min(0) }),
    defineField({ name: 'promoPrice', title: 'Preço promocional (R$)', type: 'number', group: 'preco', description: 'Opcional. Mostra o preço antigo riscado.' }),
    defineField({
      name: 'sobConsulta',
      title: 'Preço sob consulta',
      type: 'boolean',
      group: 'preco',
      initialValue: false,
      description: 'Ligado: o site mostra "Consulte" no lugar do preço e o simulador não calcula a volta.',
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      group: 'preco',
      initialValue: 'disponivel',
      options: {
        list: [
          { title: 'Disponível', value: 'disponivel' },
          { title: 'Reservado', value: 'reservado' },
          { title: 'Vendido', value: 'vendido' },
        ],
        layout: 'radio',
      },
    }),
    defineField({ name: 'featured', title: 'Destaque na home', type: 'boolean', group: 'preco', initialValue: false }),
    defineField({ name: 'addedAt', title: 'Entrou no estoque em', type: 'date', group: 'preco' }),

    flag('acceptsTrade', 'Aceita troca'),
    flag('acceptsFinancing', 'Aceita financiamento'),
    flag('singleOwner', 'Único dono'),
    flag('ipvaPaid', 'IPVA pago'),
    flag('inspectionOk', 'Laudo cautelar aprovado'),
    flag('dealerServiced', 'Revisões na concessionária'),
    flag('spareKey', 'Chave reserva'),

    defineField({
      name: 'images',
      title: 'Fotos',
      type: 'array',
      group: 'midia',
      description: 'A primeira é a capa. Sem fotos, o site mostra uma ilustração na cor do veículo.',
      of: [
        defineArrayMember({
          type: 'image',
          options: { hotspot: true },
          fields: [defineField({ name: 'alt', title: 'Texto alternativo', type: 'string' })],
        }),
      ],
    }),
    defineField({ name: 'video', title: 'Link do vídeo (Reels, YouTube…)', type: 'url', group: 'midia' }),
  ],
  preview: {
    select: { brand: 'brand', model: 'model', year: 'yearModel', status: 'status', media: 'images.0' },
    prepare: ({ brand, model, year, status, media }) => ({
      title: [brand, model].filter(Boolean).join(' '),
      subtitle: [year, status].filter(Boolean).join(' · '),
      media,
    }),
  },
})
