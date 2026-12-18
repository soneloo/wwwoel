const SAFE_COLOR =
  /^(#[0-9a-f]{3,8}|rgba?\(\s*[\d.%\s,/]+\s*\)|hsla?\(\s*[\d.%\s,/deg]+\s*\)|[a-z]{3,20})$/i

export function colorFromStyle(style: string | null | undefined): string | null {
  if (!style) return null
  const value = style.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i)?.[1]?.trim()
  if (!value || !SAFE_COLOR.test(value)) return null
  return value
}

export function toPickerHex(value: string | null | undefined, fallback = '#111111'): string {
  const raw = value?.trim() ?? ''
  if (/^#[0-9a-f]{6}$/i.test(raw)) return raw.toLowerCase()
  if (/^#[0-9a-f]{3}$/i.test(raw)) {
    const [r, g, b] = raw.slice(1)
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase()
  }
  const rgb = raw.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i)
  if (!rgb) return fallback
  const channel = (part: string) =>
    Math.max(0, Math.min(255, Number(part))).toString(16).padStart(2, '0')
  return `#${channel(rgb[1])}${channel(rgb[2])}${channel(rgb[3])}`
}
