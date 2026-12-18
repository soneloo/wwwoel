import { createServerFeature } from '@payloadcms/richtext-lexical'

export const TextColorFeature = createServerFeature({
  key: 'textColor',
  feature: {
    ClientFeature: '@/lexical/textColor/feature.client#TextColorFeatureClient',
  },
})
