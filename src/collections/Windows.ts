import type { CollectionConfig } from 'payload'

import { contentBlocks } from '../blocks/contentBlocks'

export const Windows: CollectionConfig = {
  slug: 'windows',
  labels: { singular: 'Okno', plural: 'Okna' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'placement'],
    description: 'Dymek otwierany z elementu albo z napisu na stronie głównej.',
  },
  access: {
    read: () => true,
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nazwa', required: true },
    {
      type: 'row',
      fields: [
        { name: 'width', type: 'number', label: 'Szerokość (px)', defaultValue: 320, min: 160, required: true },
        { name: 'height', type: 'number', label: 'Wysokość (px)', defaultValue: 360, min: 120, required: true },
        {
          name: 'placement',
          type: 'select',
          label: 'Pojawia się',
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
      name: 'content',
      type: 'blocks',
      label: 'Zawartość',
      blocks: contentBlocks,
    },
  ],
}
