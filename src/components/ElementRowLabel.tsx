'use client'

import { useRowLabel } from '@payloadcms/ui'

export const ElementRowLabel = () => {
  const { data } = useRowLabel<{ name?: string | null; kind?: string | null }>()
  return (
    <span className="element-row-label">
      {data?.name || 'Element'}
      <span className="element-row-label__kind">{data?.kind === 'content' ? 'treść' : 'grafika'}</span>
    </span>
  )
}
