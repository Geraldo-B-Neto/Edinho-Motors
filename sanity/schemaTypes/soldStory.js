import { defineArrayMember, defineField, defineType } from 'sanity'
import { CATEGORY_OPTIONS, COLOR_OPTIONS, imageWithAlt } from './shared.js'

const side = (name, title) =>
  defineField({
    name,
    title,
    type: 'object',
    validation: (r) => r.required(),
    fields: [
      defineField({ name: 'label', title: 'Veículo', type: 'string', description: 'Ex.: Gol G5 2012', validation: (r) => r.required() }),
      defineField({ name: 'category', title: 'Categoria (para a ilustração)', type: 'string', options: { list: CATEGORY_OPTIONS } }),
      defineField({ name: 'color', title: 'Cor', type: 'string', options: { list: COLOR_OPTIONS } }),
      defineField({ name: 'km', title: 'Km', type: 'number' }),
    ],
  })

/** "Vendidos!": cada troca fechada, com o que entrou, o que saiu e a volta. */
export const soldStory = defineType({
  name: 'soldStory',
  title: 'Vendidos! (troca fechada)',
  type: 'document',
  fields: [
    defineField({ name: 'client', title: 'Cliente (primeiro nome)', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: (doc) => `${doc.client ?? ''} ${doc.entered?.label ?? ''} ${doc.left?.label ?? ''}` },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'city', title: 'Cidade', type: 'string' }),
    defineField({ name: 'date', title: 'Data da entrega', type: 'date' }),
    defineField({ name: 'featured', title: 'Mostrar na home', type: 'boolean', initialValue: false }),
    side('entered', 'Entrou na troca'),
    side('left', 'Saiu da loja'),
    defineField({
      name: 'direction',
      title: 'Quem pagou a volta',
      type: 'string',
      options: {
        list: [
          { title: 'Cliente pagou', value: 'paga' },
          { title: 'Cliente recebeu', value: 'recebe' },
        ],
        layout: 'radio',
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'volta', title: 'Valor da volta (R$)', type: 'number', validation: (r) => r.min(0) }),
    defineField({ name: 'days', title: 'Dias para fechar', type: 'number' }),
    defineField({ name: 'evaluationMinutes', title: 'Minutos de avaliação', type: 'number' }),
    defineField({ name: 'payment', title: 'Forma de pagamento', type: 'string', description: 'Ex.: Pix + financiamento em 48x' }),
    defineField({ name: 'rating', title: 'Nota (1 a 5)', type: 'number', initialValue: 5, validation: (r) => r.min(1).max(5) }),
    defineField({ name: 'quote', title: 'Depoimento', type: 'text', rows: 3 }),
    imageWithAlt('image', 'Foto da entrega'),
    defineField({ name: 'video', title: 'Link do vídeo', type: 'url' }),
    defineField({
      name: 'steps',
      title: 'Como foi (opcional)',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'title', title: 'Título', type: 'string' }),
            defineField({ name: 'text', title: 'Texto', type: 'text', rows: 2 }),
          ],
        }),
      ],
    }),
  ],
  orderings: [{ title: 'Mais recentes', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }],
  preview: {
    select: { client: 'client', a: 'entered.label', b: 'left.label', media: 'image' },
    prepare: ({ client, a, b, media }) => ({ title: `${a ?? '?'} → ${b ?? '?'}`, subtitle: client, media }),
  },
})
