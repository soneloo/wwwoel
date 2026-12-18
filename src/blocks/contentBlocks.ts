import type { Block } from 'payload'

import { mediaField } from '../fields/mediaField'
import { SITE_PAGES } from '../lib/pages'

export const TextBlock: Block = {
  slug: 'text',
  labels: { singular: 'Tekst', plural: 'Teksty' },
  fields: [{ name: 'content', type: 'richText', label: 'Treść' }],
}

export const ImageBlock: Block = {
  slug: 'image',
  labels: { singular: 'Obraz', plural: 'Obrazy' },
  fields: [
    mediaField({ name: 'image', label: 'Obraz (raster lub SVG)', required: true }),
    { name: 'caption', type: 'text', label: 'Podpis' },
  ],
}

export const ButtonBlock: Block = {
  slug: 'button',
  labels: { singular: 'Przycisk', plural: 'Przyciski' },
  fields: [
    { name: 'label', type: 'text', label: 'Napis na przycisku', required: true },
    {
      name: 'action',
      type: 'select',
      label: 'Działanie',
      required: true,
      defaultValue: 'download',
      options: [
        { label: 'Pobierz plik', value: 'download' },
        { label: 'Przekierowanie', value: 'link' },
      ],
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'files',
      label: 'Plik',
      admin: {
        condition: (_, sibling) => sibling?.action === 'download',
      },
    },
    {
      name: 'destination',
      type: 'radio',
      label: 'Dokąd',
      defaultValue: 'internal',
      options: [
        { label: 'Podstrona', value: 'internal' },
        { label: 'Adres zewnętrzny', value: 'external' },
      ],
      admin: {
        condition: (_, sibling) => sibling?.action === 'link',
      },
    },
    {
      name: 'page',
      type: 'select',
      label: 'Podstrona',
      options: [...SITE_PAGES],
      admin: {
        condition: (_, sibling) => sibling?.action === 'link' && sibling?.destination !== 'external',
      },
    },
    {
      name: 'url',
      type: 'text',
      label: 'Adres zewnętrzny',
      admin: {
        description: 'Otwiera się w nowej karcie. Najpierw pojawia się prośba o potwierdzenie.',
        condition: (_, sibling) => sibling?.action === 'link' && sibling?.destination === 'external',
      },
    },
  ],
}

export const PdfBlock: Block = {
  slug: 'pdf',
  labels: { singular: 'PDF', plural: 'PDF-y' },
  fields: [
    {
      name: 'file',
      type: 'upload',
      relationTo: 'publications',
      label: 'Publikacja',
      required: true,
      admin: { description: 'Ten sam PDF co na liście publikacji. Nie wgrywa się go drugi raz.' },
    },
    {
      name: 'height',
      type: 'number',
      label: 'Wysokość podglądu (px)',
      defaultValue: 360,
      min: 150,
    },
  ],
}

export const contentBlocks = [TextBlock, ImageBlock, PdfBlock, ButtonBlock]
