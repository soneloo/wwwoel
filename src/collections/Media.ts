import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Obraz', plural: 'Obrazy' },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Opis alternatywny',
    },
  ],
  upload: {
    staticDir: 'uploads/media',
    mimeTypes: ['image/*'],
    admin: {
      components: {
        controls: ['@/components/ClipboardPasteControl#ClipboardPasteControl'],
      },
    },
  },
}
