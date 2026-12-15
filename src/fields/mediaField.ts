import type { UploadField } from 'payload'

type MediaField = Omit<UploadField, 'type' | 'relationTo'> & { name: string }

export function mediaField(field: MediaField): UploadField {
  return {
    type: 'upload',
    relationTo: 'media',
    ...field,
    admin: {
      ...field.admin,
      components: {
        ...field.admin?.components,
        Field: '@/components/PasteMediaField#PasteMediaField',
    },
  },
} as UploadField
}
