import { defineField, defineType } from 'sanity'

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Depoimento',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Nome', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'context', title: 'Contexto', type: 'string', description: 'Ex.: Trocou um Uno num HB20' }),
    defineField({ name: 'rating', title: 'Nota (1 a 5)', type: 'number', initialValue: 5, validation: (r) => r.min(1).max(5) }),
    defineField({ name: 'text', title: 'Depoimento', type: 'text', rows: 4, validation: (r) => r.required() }),
    defineField({ name: 'order', title: 'Ordem', type: 'number' }),
  ],
})
