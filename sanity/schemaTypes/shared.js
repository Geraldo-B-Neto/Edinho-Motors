import { defineField } from 'sanity'

export const imageWithAlt = (name, title, description) =>
  defineField({
    name,
    title,
    description,
    type: 'image',
    options: { hotspot: true },
    fields: [defineField({ name: 'alt', title: 'Texto alternativo', type: 'string' })],
  })

export const CATEGORY_OPTIONS = [
  { title: 'Hatch', value: 'hatch' },
  { title: 'Sedã', value: 'sedan' },
  { title: 'SUV e Jipe', value: 'suv' },
  { title: 'Picape', value: 'picape' },
  { title: 'Minivan', value: 'minivan' },
  { title: 'Caminhões e utilitários', value: 'utilitarios' },
  { title: 'Motos', value: 'motos' },
]

export const COLOR_OPTIONS = ['Branco', 'Prata', 'Cinza', 'Preto', 'Vermelho', 'Azul', 'Verde', 'Bege', 'Marrom', 'Amarelo', 'Laranja']
