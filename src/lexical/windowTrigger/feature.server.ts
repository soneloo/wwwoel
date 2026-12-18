import { createServerFeature, createNode } from '@payloadcms/richtext-lexical'
import { sanitizeFields, type Field } from 'payload'

import { WindowTriggerNode } from './node'

const fields: Field[] = [
  {
    name: 'window',
    type: 'relationship',
    relationTo: 'windows',
    label: 'Okno',
    required: true,
  },
]

export const WindowTriggerFeature = createServerFeature({
  key: 'windowTrigger',
  feature: async ({ config, isRoot, parentIsLocalized }) => {
    const sanitized = await sanitizeFields({
      config: config as never,
      fields,
      parentIsLocalized,
      requireFieldLevelRichTextEditor: isRoot,
      validRelationships: config.collections.map((collection) => collection.slug),
    })

    return {
      ClientFeature: '@/lexical/windowTrigger/feature.client#WindowTriggerFeatureClient',
      generateSchemaMap: () => {
        const schemaMap = new Map()
        schemaMap.set('fields', { fields: sanitized })
        return schemaMap
      },
      nodes: [
        createNode({
          node: WindowTriggerNode,
          getSubFields: () => sanitized,
          getSubFieldsData: ({ node }) => node?.fields,
        }),
      ],
      sanitizedServerFeatureProps: {},
    }
  },
})
