import type { CollectionConfig } from 'payload'

import { mediaField } from '../fields/mediaField'
import { GRID_COLUMNS, TILE_SIZE_OPTIONS } from '../lib/tiles'

export const Items: CollectionConfig = {
  slug: 'items',
  labels: { singular: 'Item siatki', plural: 'Itemy siatki' },
  orderable: true,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'image', 'caption'],
    description: 'Elementy podstrony /galeria. Kolejność zmieniasz przeciągając wiersze na liście.',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Nazwa (wewnętrzna)',
      required: true,
    },
    mediaField({
      name: 'image',
      label: 'Główne zdjęcie',
      required: true,
    }),
    {
      name: 'caption',
      type: 'text',
      label: 'Podpis na siatce (opcjonalny)',
    },
    {
      name: 'subitems',
      type: 'array',
      label: 'Subitemy',
      labels: { singular: 'Subitem', plural: 'Subitemy' },
      admin: {
        description:
          'Kolejność = kolejność układania kafelków. Rozmiar "Auto" dobiera kształt z proporcji zdjęcia. Kolumna przypina kafelek do konkretnej kolumny (desktop, siatka 6-kolumnowa).',
        initCollapsed: true,
      },
      fields: [
        mediaField({
          name: 'image',
          label: 'Zdjęcie (puste = kafelek tekstowy)',
        }),
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', label: 'Opis' },
            { name: 'note', type: 'text', label: 'Dopisek (np. marka)' },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'size',
              type: 'select',
              label: 'Rozmiar kafelka',
              defaultValue: 'auto',
              options: TILE_SIZE_OPTIONS,
            },
            {
              name: 'column',
              type: 'select',
              label: 'Kolumna startowa',
              defaultValue: 'auto',
              options: [
                { label: 'Auto', value: 'auto' },
                ...Array.from({ length: GRID_COLUMNS }, (_, i) => ({
                  label: String(i + 1),
                  value: String(i + 1),
                })),
              ],
            },
          ],
        },
      ],
    },
  ],
}
