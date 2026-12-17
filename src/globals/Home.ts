import type { Block, Field, GlobalConfig } from 'payload'

import { mediaField } from '../fields/mediaField'
import { SITE_PAGES } from '../lib/pages'

const TextBlock: Block = {
  slug: 'text',
  labels: { singular: 'Tekst', plural: 'Teksty' },
  fields: [{ name: 'content', type: 'richText', label: 'Treść' }],
}

const ImageBlock: Block = {
  slug: 'image',
  labels: { singular: 'Obraz', plural: 'Obrazy' },
  fields: [
    mediaField({ name: 'image', label: 'Obraz (raster lub SVG)', required: true }),
    { name: 'caption', type: 'text', label: 'Podpis' },
  ],
}

const ButtonBlock: Block = {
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

const PdfBlock: Block = {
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

export const WINDOW_KEYS = ['window1', 'window2', 'window3'] as const

const windowGroup = (key: (typeof WINDOW_KEYS)[number], index: number): Field => ({
  name: key,
  type: 'group',
  label: `Okno ${index + 1}`,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', label: 'Napis na elemencie', defaultValue: `element ${index + 1}` },
        mediaField({
          name: 'triggerImage',
          label: 'Grafika elementu (opcjonalna)',
        }),
      ],
    },
    {
      type: 'row',
      admin: { className: 'trigger-size-row' },
      fields: [
        {
          name: 'triggerPreset',
          type: 'ui',
          admin: {
            width: '40%',
            components: {
              Field: '@/components/TriggerPresetField#TriggerPresetField',
            },
          },
        },
        {
          name: 'triggerSizeValue',
          type: 'number',
          label: 'Rozmiar elementu',
          min: 1,
          defaultValue: 190,
          admin: {
            width: '35%',
            step: 1,
            description: 'Szerokość planety albo domyślnego kształtu. Nie zmienia okienka.',
          },
        },
        {
          name: 'triggerUnit',
          type: 'select',
          label: 'Jednostka',
          defaultValue: 'px',
          options: [
            { label: 'px', value: 'px' },
            { label: 'vw', value: 'vw' },
            { label: 'vh', value: 'vh' },
          ],
          admin: { width: '25%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'width', type: 'number', label: 'Szerokość okna (px)', defaultValue: 320, min: 160, required: true },
        { name: 'height', type: 'number', label: 'Wysokość okna (px)', defaultValue: 360, min: 120, required: true },
        {
          name: 'placement',
          type: 'select',
          label: 'Okno pojawia się',
          defaultValue: 'right',
          required: true,
          options: [
            { label: 'Z prawej', value: 'right' },
            { label: 'Z lewej', value: 'left' },
            { label: 'Nad elementem', value: 'top' },
            { label: 'Pod elementem', value: 'bottom' },
          ],
        },
      ],
    },
    {
      name: 'lockRatio',
      type: 'checkbox',
      label: 'Zablokuj proporcje',
      defaultValue: false,
      admin: {
        description: 'Przy zmianie szerokości albo wysokości druga wartość przelicza się sama.',
        components: {
          Field: '@/components/RatioLockField#RatioLockField',
        },
      },
    },
    {
      name: 'content',
      type: 'blocks',
      label: 'Zawartość okna',
      blocks: [TextBlock, ImageBlock, PdfBlock, ButtonBlock],
    },
  ],
})

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Strona główna',
  access: {
    read: () => true,
  },
  fields: [
    { name: 'title', type: 'text', label: 'Duży tytuł', defaultValue: 'OEL' },
    {
      type: 'tabs',
      tabs: WINDOW_KEYS.map((key, i) => ({
        label: `Okno ${i + 1}`,
        fields: [windowGroup(key, i)],
      })),
    },
  ],
}
