type Uploadish = { url?: string | null } | number | null | undefined

export function mediaUrl(doc: Uploadish): string | null {
  return doc && typeof doc === 'object' ? (doc.url ?? null) : null
}
