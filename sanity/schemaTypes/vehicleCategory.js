import { defineField, defineType } from 'sanity'
import { imageWithAlt } from './shared.js'

export const vehicleCategory = defineType({
  name: 'vehicleCategory',
  title: 'Categoria de veículo',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Nome', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title' },
      description: 'Use hatch, sedan, suv, picape, minivan, utilitarios ou motos para aproveitar as ilustrações.',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'tagline', title: 'Frase curta', type: 'string' }),
    imageWithAlt('image', 'Foto (opcional)'),
    defineField({ name: 'order', title: 'Ordem', type: 'number' }),
  ],
  orderings: [{ title: 'Ordem', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
})
