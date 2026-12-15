'use client'

import { CheckboxField, useFieldPath, useFormFields } from '@payloadcms/ui'
import type { CheckboxFieldClientComponent } from 'payload'
import { useEffect, useRef } from 'react'

const MIN_WIDTH = 160
const MIN_HEIGHT = 120

export const RatioLockField: CheckboxFieldClientComponent = (props) => {
  const path = useFieldPath()
  const base = path.replace(/\.lockRatio$/, '')
  const widthPath = `${base}.width`
  const heightPath = `${base}.height`

  const dispatch = useFormFields(([, d]) => d)
  const width = useFormFields(([fields]) => num(fields[widthPath]?.value))
  const height = useFormFields(([fields]) => num(fields[heightPath]?.value))
  const locked = useFormFields(([fields]) => Boolean(fields[path]?.value))

  const ratio = useRef<number | null>(null)
  const prev = useRef({ width, height, locked })
  const ignore = useRef<{ width?: number; height?: number }>({})

  useEffect(() => {
    const previous = prev.current
    prev.current = { width, height, locked }

    if (!locked) {
      ratio.current = width && height ? width / height : null
      return
    }

    if (!previous.locked) {
      ratio.current = width && height ? width / height : ratio.current
      return
    }

    if (!ratio.current) return

    const widthChanged = width !== previous.width && width !== ignore.current.width
    const heightChanged = height !== previous.height && height !== ignore.current.height

    if (widthChanged && !heightChanged && width) {
      const next = Math.max(MIN_HEIGHT, Math.round(width / ratio.current))
      ignore.current.height = next
      if (next !== height) dispatch({ type: 'UPDATE', path: heightPath, value: next })
    } else if (heightChanged && !widthChanged && height) {
      const next = Math.max(MIN_WIDTH, Math.round(height * ratio.current))
      ignore.current.width = next
      if (next !== width) dispatch({ type: 'UPDATE', path: widthPath, value: next })
    }
  }, [locked, width, height, dispatch, widthPath, heightPath])

  return <CheckboxField {...props} path={path} />
}

function num(value: unknown): number | undefined {
  const n = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN
  return Number.isFinite(n) ? n : undefined
}
