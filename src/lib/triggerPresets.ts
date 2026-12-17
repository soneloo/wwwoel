export const TRIGGER_PRESETS = [
  { label: 'Bardzo mały', value: 'xs', size: 78, unit: 'px' },
  { label: 'Mały', value: 'sm', size: 120, unit: 'px' },
  { label: 'Normalny', value: 'md', size: 190, unit: 'px' },
  { label: 'Duży', value: 'lg', size: 300, unit: 'px' },
] as const

export type TriggerUnit = 'px' | 'vw' | 'vh'

export function matchTriggerPreset(size: unknown, unit: unknown) {
  const n = typeof size === 'number' ? size : typeof size === 'string' ? Number(size) : NaN
  if (!Number.isFinite(n)) return undefined
  return TRIGGER_PRESETS.find((preset) => preset.size === n && preset.unit === unit)
}
