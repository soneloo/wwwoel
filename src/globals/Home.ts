import type { Field, GlobalConfig } from 'payload'

import { contentBlocks } from '../blocks/contentBlocks'
import { colorField } from '../fields/colorField'
import { mediaField } from '../fields/mediaField'
import { SITE_PAGES } from '../lib/pages'

type Sibling = {
  kind?: string
  transparent?: boolean
  action?: string
  labelAction?: string
  showLabel?: boolean
}

const isGraphic = (_: unknown, sibling?: Sibling) => sibling?.kind !== 'content'
const isContent = (_: unknown, sibling?: Sibling) => sibling?.kind === 'content'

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

function sizeRow(kind: 'phone' | 'wide'): Field {
  return {
    type: 'row',
    admin: { className: `element-section trigger-size-row element-size--${kind}` },
    fields: [
      {
        name: `${kind}SizePreset`,
        type: 'ui',
        admin: {
          components: {
            Field: '@/components/TriggerPresetField#TriggerPresetField',
          },
        },
      },
      {
        name: `${kind}Width`,
        type: 'number',
        label: 'Szerokość',
        min: 1,
        admin: { width: '7rem', step: 1, placeholder: 'auto', className: 'size-axis' },
      },
      {
        name: `${kind}Height`,
        type: 'number',
        label: 'Wysokość',
        min: 1,
        admin: { width: '7rem', step: 1, placeholder: 'auto', className: 'size-axis' },
      },
      {
        name: `${kind}SizeUnit`,
        type: 'select',
        label: 'Jednostka',
        defaultValue: 'px',
        required: true,
        options: SIZE_UNITS,
        admin: { width: '10.5rem' },
      },
    ],
  }
}

function actionFields(kind: 'element' | 'label'): Field[] {
  const action = kind === 'element' ? 'action' : 'labelAction'
  const page = kind === 'element' ? 'page' : 'labelPage'
  const url = kind === 'element' ? 'url' : 'labelUrl'
  const windowField = kind === 'element' ? 'window' : 'labelWindow'
  const actionClass = kind === 'element' ? 'identity-action' : 'label-action-kind'
  const targetClass = kind === 'element' ? 'identity-target' : 'label-action-target'
  const visible = (sibling?: Sibling) => kind === 'element' || sibling?.showLabel === true

  return [
    {
      name: action,
      type: 'select',
      label: 'Akcja',
      defaultValue: 'none',
      required: true,
      options: ACTION_OPTIONS,
      admin: {
        width: '12rem',
        className: actionClass,
        condition: (_, sibling) => visible(sibling),
      },
    },
    {
      name: page,
      type: 'select',
      label: 'Podstrona',
      options: [...SITE_PAGES],
      admin: {
        className: targetClass,
        condition: (_, sibling) => visible(sibling) && sibling?.[action] === 'internal',
      },
    },
    {
      name: url,
      type: 'text',
      label: 'Adres zewnętrzny',
      admin: {
        className: targetClass,
        description: 'Nowa karta, po potwierdzeniu.',
        condition: (_, sibling) => visible(sibling) && sibling?.[action] === 'external',
      },
    },
    {
      name: windowField,
      type: 'relationship',
      relationTo: 'windows',
      label: 'Okno',
      admin: {
        className: targetClass,
        condition: (_, sibling) => visible(sibling) && sibling?.[action] === 'window',
      },
    },
  ]
}

function axis(name: string, layout: 'phone' | 'wide'): Field {
  return {
    name,
    type: 'number',
    label: name.endsWith('X') ? 'X' : 'Y',
    defaultValue: 50,
    required: true,
    admin: {
      width: '6rem',
      step: 1,
      className: `element-axis element-axis--${layout}`,
    },
  }
}

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Strona główna',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'row',
      admin: { className: 'home-title' },
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Duży tytuł',
          defaultValue: 'OEL',
          admin: { width: '16rem' },
        },
      ],
    },
    {
      name: 'elements',
      type: 'array',
      label: 'Elementy',
      labels: { singular: 'Element', plural: 'Elementy' },
      admin: {
        className: 'home-elements',
        initCollapsed: true,
        description: 'Kolejność na liście to warstwa: ostatni jest na wierzchu.',
        components: {
          RowLabel: '@/components/ElementRowLabel#ElementRowLabel',
          afterInput: ['@/components/AddElementKind#AddElementKind'],
          beforeInput: ['@/components/ConfirmElementRemove#ConfirmElementRemove'],
        },
      },
      fields: [
        {
          type: 'row',
          admin: { className: 'element-section element-identity' },
          fields: [
            {
              name: 'kind',
              type: 'select',
              label: 'Rodzaj',
              defaultValue: 'graphic',
              required: true,
              options: [
                { label: 'Graficzny', value: 'graphic' },
                { label: 'Treść', value: 'content' },
              ],
              admin: { hidden: true },
            },
            {
              name: 'name',
              type: 'text',
              label: 'Nazwa',
              required: true,
              admin: { width: '12rem', className: 'identity-name' },
            },
            {
              type: 'row',
              admin: { className: 'element-shape', condition: isContent },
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
                  admin: { width: '13rem', className: 'shape-select' },
                },
                {
                  name: 'transparent',
                  type: 'checkbox',
                  label: 'Tło przezroczyste',
                  defaultValue: false,
                  admin: { width: '11rem' },
                },
              ],
            },
            {
              type: 'row',
              admin: { className: 'element-shape-colors', condition: isContent },
              fields: [
                colorField({
                  name: 'background',
                  label: 'Kolor tła',
                  defaultValue: '#ffffff',
                  admin: {
                    width: '12rem',
                    condition: (_, sibling) => sibling?.kind === 'content' && !sibling?.transparent,
                  },
                }),
                colorField({
                  name: 'borderColor',
                  label: 'Kolor obrysu',
                  defaultValue: '#111111',
                  admin: { width: '12rem' },
                }),
                {
                  name: 'borderWidth',
                  type: 'number',
                  label: 'Obrys (px)',
                  defaultValue: 0,
                  min: 0,
                  admin: { width: '7rem', step: 1 },
                },
              ],
            },
            ...actionFields('element'),
            mediaField({
              name: 'image',
              label: 'Grafika',
              admin: {
                className: 'element-media',
                condition: isGraphic,
              },
            }),
          ],
        },
        {
          type: 'row',
          admin: { className: 'element-section element-position' },
          fields: [
            {
              name: 'preview',
              type: 'ui',
              admin: {
                components: {
                  Field: '@/components/ScenePreviewField#ScenePreviewField',
                },
              },
            },
            {
              type: 'row',
              admin: { className: 'element-coords' },
              fields: [
                axis('phoneX', 'phone'),
                axis('phoneY', 'phone'),
                axis('wideX', 'wide'),
                axis('wideY', 'wide'),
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
          ],
        },
        sizeRow('phone'),
        sizeRow('wide'),
        {
          type: 'row',
          admin: { className: 'element-section element-label', condition: isGraphic },
          fields: [
            {
              name: 'showLabel',
              type: 'checkbox',
              label: 'Tekst na środku',
              defaultValue: false,
              admin: { width: '12rem', className: 'label-toggle' },
            },
            {
              name: 'label',
              type: 'text',
              label: 'Tekst',
              admin: {
                width: '12rem',
                className: 'label-text',
                condition: (_, sibling) => sibling?.showLabel === true,
              },
            },
            {
              name: 'labelOffsetX',
              type: 'number',
              label: 'X (px)',
              defaultValue: 0,
              required: true,
              admin: {
                width: '6rem',
                step: 1,
                className: 'label-offset',
                condition: (_, sibling) => sibling?.showLabel === true,
              },
            },
            {
              name: 'labelOffsetY',
              type: 'number',
              label: 'Y (px)',
              defaultValue: 0,
              required: true,
              admin: {
                width: '6rem',
                step: 1,
                className: 'label-offset',
                condition: (_, sibling) => sibling?.showLabel === true,
              },
            },
            ...actionFields('label'),
          ],
        },
        {
          name: 'content',
          type: 'blocks',
          label: 'Treść pudełka',
          blocks: contentBlocks,
          admin: {
            condition: isContent,
            description: 'Widoczna od razu na stronie.',
          },
        },
      ],
    },
  ],
}
