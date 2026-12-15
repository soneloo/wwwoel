import type { CollectionConfig } from 'payload'

export const Files: CollectionConfig = {
  slug: 'files',
  labels: { singular: 'Plik do pobrania', plural: 'Pliki do pobrania' },
  admin: {
    useAsTitle: 'filename',
    description: 'Pliki podpinane pod przycisk „pobierz” w okienkach na stronie głównej.',
  },
  access: {
    read: () => true,
  },
  fields: [],
  upload: {
    staticDir: 'uploads/files',
    mimeTypes: ['application/pdf', 'image/*', 'application/zip', 'text/plain'],
  },
}
