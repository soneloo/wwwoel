'use client'

import { Button, useFormFields } from '@payloadcms/ui'
import type { UIFieldClientComponent } from 'payload'

const AXES = ['phoneX', 'phoneY', 'wideX', 'wideY'] as const

export const CenterPositionField: UIFieldClientComponent = ({ path }) => {
  const base = path.replace(/\.center$/, '')
  const dispatch = useFormFields(([, d]) => d)

  return (
    <Button
      buttonStyle="pill"
      size="small"
      type="button"
      onClick={() => {
        for (const axis of AXES) {
          dispatch({ type: 'UPDATE', path: `${base}.${axis}`, value: 50 })
        }
      }}
    >
      Wyśrodkuj
    </Button>
  )
}
