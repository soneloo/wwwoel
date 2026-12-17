'use client'

import { useRowLabel } from '@payloadcms/ui'

export const ElementRowLabel = () => {
  const { data } = useRowLabel<{ name?: string | null }>()
  return <span>{data?.name || 'Element'}</span>
}
