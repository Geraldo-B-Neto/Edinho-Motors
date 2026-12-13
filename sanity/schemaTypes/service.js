import { defineArrayMember, defineField, defineType } from 'sanity'
import { imageWithAlt } from './shared.js'

export const service = defineType({
  name: 'service',
  title: 'Serviço',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Nome', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Slug', type: 'slug', options: { source: 'title' }, validation: (r) => r.required() }),
    defineField({
      name: 'icon',
      title: 'Ícone',
      type: 'string',
      options: { list: ['swap', 'cash', 'percent', 'store', 'doc'] },
    }),
    defineField({ name: 'tagline', title: 'Frase curta', type: 'string' }),
    defineField({ name: 'intro', title: 'Introdução', type: 'text', rows: 3 }),
    imageWithAlt('image', 'Imagem (opcional)'),
    defineField({
      name: 'modalities',
      title: 'Modalidades',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'name', title: 'Nome', type: 'string' }),
            defineField({ name: 'description', title: 'Descrição', type: 'text', rows: 2 }),
            defineField({ name: 'features', title: 'Itens', type: 'array', of: [{ type: 'string' }] }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'steps',
      title: 'Passo a passo',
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
    defineField({
      name: 'faq',
      title: 'Perguntas frequentes',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'question', title: 'Pergunta', type: 'string' }),
            defineField({ name: 'answer', title: 'Resposta', type: 'text', rows: 3 }),
          ],
          preview: { select: { title: 'question' } },
        }),
      ],
    }),
    defineField({ name: 'ctaTitle', title: 'Título do CTA', type: 'string' }),
    defineField({ name: 'order', title: 'Ordem', type: 'number' }),
  ],
})
