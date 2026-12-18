'use client'

import { SelectInput, useFormFields } from '@payloadcms/ui'
import type { UIFieldClientComponent } from 'payload'

import { matchTriggerPreset, TRIGGER_PRESETS } from '@/lib/triggerPresets'

export const TriggerPresetField: UIFieldClientComponent = ({ path }) => {
  const kind = path.endsWith('.phoneSizePreset') ? 'phone' : 'wide'
  const base = path.replace(/\.(phone|wide)SizePreset$/, '')
  const valuePath = `${base}.${kind}SizeValue`
  const unitPath = `${base}.${kind}SizeUnit`

  const dispatch = useFormFields(([, d]) => d)
  const size = useFormFields(([fields]) => fields[valuePath]?.value)
  const unit = useFormFields(([fields]) => fields[unitPath]?.value)
  const match = matchTriggerPreset(size, unit)

  return (
    <SelectInput
      path={path}
      name={path}
      label="Preset"
      description="Zapisuje się tylko liczba i jednostka. Preset zaznacza się sam, gdy wartość mu odpowiada."
      value={match?.value ?? ''}
      options={[
        { label: 'wybierz z listy', value: '' },
        ...TRIGGER_PRESETS.map((preset) => ({ label: preset.label, value: preset.value })),
      ]}
      onChange={(option) => {
        const picked = Array.isArray(option) ? option[0]?.value : option?.value
        const preset = TRIGGER_PRESETS.find((item) => item.value === picked)
        if (!preset) return
        dispatch({ type: 'UPDATE', path: valuePath, value: preset.size })
        dispatch({ type: 'UPDATE', path: unitPath, value: preset.unit })
      }}
    />
  )
}
