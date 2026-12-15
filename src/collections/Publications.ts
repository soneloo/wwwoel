import type { CollectionConfig } from 'payload'

import { mediaField } from '../fields/mediaField'
import { renderPdfCover } from '../lib/pdfCover'

export const Publications: CollectionConfig = {
  slug: 'publications',
  labels: { singular: 'Publikacja', plural: 'Publikacje' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', 'cover'],
    description: 'PDF-y do pobrania. Wgraj plik PDF poniżej.',
  },
  defaultSort: '-publishedAt',
  access: {
    read: () => true,
  },
  upload: {
    staticDir: 'uploads/publications',
    mimeTypes: ['application/pdf'],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Tytuł',
      required: true,
    },
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Data publikacji',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { date: { pickerAppearance: 'dayOnly' } },
    },
    mediaField({
      name: 'cover',
      label: 'Okładka',
      admin: {
        description: 'Zostaw puste — okładka wygeneruje się z 1. strony PDF przy wgrywaniu pliku.',
      },
    }),
  ],
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        if (data.cover || !req.file?.data?.length) return data

        try {
          const png = await renderPdfCover(req.file.data)
          // createLocalReq mutates the req it receives (incl. req.file), so hand it a copy
          const cover = await req.payload.create({
            collection: 'media',
            data: { alt: `Okładka: ${data.title ?? ''}` },
            file: {
              data: png,
              mimetype: 'image/png',
              name: `cover-${Date.now()}.png`,
              size: png.length,
            },
            req: { ...req },
          })
          data.cover = cover.id
        } catch (err) {
          req.payload.logger.warn({ err, msg: 'Nie udało się wygenerować okładki PDF' })
        }

        return data
      },
    ],
  },
}
