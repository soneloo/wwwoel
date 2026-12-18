import type { Field, GlobalConfig } from 'payload'

import { contentBlocks } from '../blocks/contentBlocks'
import { mediaField } from '../fields/mediaField'
import { SITE_PAGES } from '../lib/pages'

const noImage = (_: unknown, sibling?: { image?: unknown }) => !sibling?.image

const ACTION_OPTIONS = [
  { label: 'Brak', value: 'none' },
  { label: 'Podstrona', value: 'internal' },
  { label: 'Adres zewnętrzny', value: 'external' },
  { label: 'Otwórz okno', value: 'window' },
]

const SIZE_UNITS = [
  { label: 'px', value: 'px' },
  { label: 'vw', value: 'vw' },
  { label: 'vh', value: 'vh' },
]

function sizeRow(kind: 'phone' | 'wide', label: string): Field {
  return {
    type: 'row',
    admin: { className: 'trigger-size-row' },
    fields: [
      {
        name: `${kind}SizePreset`,
        type: 'ui',
        admin: {
          width: '40%',
          components: {
            Field: '@/components/TriggerPresetField#TriggerPresetField',
          },
        },
      },
      {
        name: `${kind}SizeValue`,
        type: 'number',
        label,
        min: 1,
        defaultValue: 190,
        required: true,
        admin: {
          width: '35%',
          step: 1,
          description: 'Szerokość elementu.',
        },
      },
      {
        name: `${kind}SizeUnit`,
        type: 'select',
        label: 'Jednostka',
        defaultValue: 'px',
        required: true,
        options: SIZE_UNITS,
        admin: { width: '25%' },
      },
    ],
  }
}

function actionFields(kind: 'element' | 'label'): Field[] {
  const action = kind === 'element' ? 'action' : 'labelAction'
  const page = kind === 'element' ? 'page' : 'labelPage'
  const url = kind === 'element' ? 'url' : 'labelUrl'
  const windowField = kind === 'element' ? 'window' : 'labelWindow'

  return [
    {
      name: action,
      type: 'select',
      label: kind === 'element' ? 'Akcja elementu' : 'Akcja napisu',
      defaultValue: 'none',
      required: true,
      options: ACTION_OPTIONS,
    },
    {
      name: page,
      type: 'select',
      label: 'Podstrona',
      options: [...SITE_PAGES],
      admin: { condition: (_, sibling) => sibling?.[action] === 'internal' },
    },
    {
      name: url,
      type: 'text',
      label: 'Adres zewnętrzny',
      admin: {
        description: 'Otwiera się w nowej karcie. Najpierw pojawia się prośba o potwierdzenie.',
        condition: (_, sibling) => sibling?.[action] === 'external',
      },
    },
    {
      name: windowField,
      type: 'relationship',
      relationTo: 'windows',
      label: 'Okno',
      admin: { condition: (_, sibling) => sibling?.[action] === 'window' },
    },
  ]
}

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Strona główna',
  access: {
    read: () => true,
  },
  fields: [
    { name: 'title', type: 'text', label: 'Duży tytuł', defaultValue: 'OEL' },
    {
      name: 'scenePreview',
      type: 'ui',
      admin: {
        components: {
          Field: '@/components/ScenePreviewField#ScenePreviewField',
        },
      },
    },
    {
      name: 'elements',
      type: 'array',
      label: 'Elementy',
      labels: { singular: 'Element', plural: 'Elementy' },
      admin: {
        initCollapsed: true,
        description:
          'Jedna lista. Bez grafiki element jest pudełkiem z treścią. Z grafiką staje się tym obrazem. Kolejność na liście to warstwa: ostatni jest na wierzchu.',
        components: {
          RowLabel: '@/components/ElementRowLabel#ElementRowLabel',
        },
      },
      fields: [
        { name: 'name', type: 'text', label: 'Nazwa', required: true },
        mediaField({
          name: 'image',
          label: 'Grafika (opcjonalna)',
          admin: {
            description: 'Jeśli jest grafika, element staje się tym obrazem. Kształt i treść pudełka są wtedy ukryte.',
          },
        }),
        sizeRow('phone', 'Telefon'),
        sizeRow('wide', 'Szeroki ekran'),
        {
          type: 'row',
          fields: [
            {
              name: 'phoneX',
              type: 'number',
              label: 'Telefon X (%)',
              defaultValue: 50,
              required: true,
              admin: { step: 1, description: 'Może być ujemne albo większe niż 100.' },
            },
            {
              name: 'phoneY',
              type: 'number',
              label: 'Telefon Y (%)',
              defaultValue: 50,
              required: true,
              admin: { step: 1, description: '100 to dół pierwszego ekranu. Większa liczba schodzi niżej.' },
            },
            {
              name: 'wideX',
              type: 'number',
              label: 'Szeroki ekran X (%)',
              defaultValue: 50,
              required: true,
              admin: { step: 1 },
            },
            {
              name: 'wideY',
              type: 'number',
              label: 'Szeroki ekran Y (%)',
              defaultValue: 50,
              required: true,
              admin: { step: 1, description: '100 to dół pierwszego ekranu. Większa liczba schodzi niżej.' },
            },
            {
              name: 'center',
              type: 'ui',
              admin: {
                components: {
                  Field: '@/components/CenterPositionField#CenterPositionField',
                },
              },
            },
          ],
        },
        {
          type: 'row',
          admin: { condition: noImage },
          fields: [
            {
              name: 'shape',
              type: 'select',
              label: 'Kształt',
              defaultValue: 'rect',
              required: true,
              options: [
                { label: 'Prostokąt', value: 'rect' },
                { label: 'Koło', value: 'circle' },
              ],
            },
            {
              name: 'transparent',
              type: 'checkbox',
              label: 'Tło przezroczyste',
              defaultValue: true,
            },
            {
              name: 'background',
              type: 'text',
              label: 'Kolor tła',
              defaultValue: '#ffffff',
              admin: { condition: (_, sibling) => !sibling?.image && !sibling?.transparent },
            },
            {
              name: 'borderColor',
              type: 'text',
              label: 'Kolor obramowania',
              defaultValue: '#111111',
            },
            {
              name: 'borderWidth',
              type: 'number',
              label: 'Grubość obramowania (px)',
              defaultValue: 0,
              min: 0,
              admin: { step: 1 },
            },
          ],
        },
        {
          name: 'content',
          type: 'blocks',
          label: 'Treść pudełka',
          blocks: contentBlocks,
          admin: {
            condition: noImage,
            description: 'Widoczna od razu na stronie. Znika, gdy element ma grafikę.',
          },
        },
        { type: 'row', fields: actionFields('element') },
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', label: 'Napis na środku' },
            {
              name: 'labelOffsetX',
              type: 'number',
              label: 'Przesunięcie X (px)',
              defaultValue: 0,
              required: true,
              admin: { step: 1, description: 'Od środka elementu. Ujemne jest w lewo.' },
            },
            {
              name: 'labelOffsetY',
              type: 'number',
              label: 'Przesunięcie Y (px)',
              defaultValue: 0,
              required: true,
              admin: { step: 1, description: 'Od środka elementu. Dodatnie jest w dół.' },
            },
          ],
        },
        { type: 'row', fields: actionFields('label') },
      ],
    },
  ],
}
