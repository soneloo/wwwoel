import type { TextField } from 'payload'

type ColorFieldArgs = {
  name: string
  label: string
  defaultValue: string
  admin?: TextField['admin']
}

export function colorField({ name, label, defaultValue, admin }: ColorFieldArgs): TextField {
  return {
    name,
    type: 'text',
    label,
    defaultValue,
    admin: {
      ...admin,
      components: {
        ...admin?.components,
        Field: '@/components/ColorField#ColorField',
      },
    },
  }
}
