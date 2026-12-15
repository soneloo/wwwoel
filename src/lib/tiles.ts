export const GRID_COLUMNS = 6

export const TILE_SIZES = {
  small: { label: 'Mały (2×3)', cols: 2, rows: 3 },
  medium: { label: 'Średni pionowy (2×4)', cols: 2, rows: 4 },
  tall: { label: 'Wysoki (2×6)', cols: 2, rows: 6 },
  wide: { label: 'Szeroki (3×3)', cols: 3, rows: 3 },
  large: { label: 'Duży (3×5)', cols: 3, rows: 5 },
  text: { label: 'Sam tekst (2×1)', cols: 2, rows: 1 },
} as const

export type TileSize = keyof typeof TILE_SIZES

export const TILE_SIZE_OPTIONS = [
  { label: 'Auto (z proporcji zdjęcia)', value: 'auto' },
  ...Object.entries(TILE_SIZES).map(([value, { label }]) => ({ label, value })),
]

type TileInput = {
  size?: string | null
  hasImage: boolean
  width?: number | null
  height?: number | null
  textLength: number
}

export function resolveTileSize({ size, hasImage, width, height, textLength }: TileInput): TileSize {
  if (size && size !== 'auto' && size in TILE_SIZES) return size as TileSize
  if (!hasImage) return 'text'

  const ratio = width && height ? width / height : 1
  if (ratio > 1.3) return 'wide'
  if (ratio < 0.6) return 'tall'
  return textLength > 60 ? 'medium' : 'small'
}
