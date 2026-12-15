export const SITE_PAGES = [
  { label: 'Strona główna', value: '/' },
  { label: 'Galeria', value: '/galeria' },
  { label: 'Publikacje', value: '/publikacje' },
] as const

export function safeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    return url.toString()
  } catch {
    return null
  }
}
