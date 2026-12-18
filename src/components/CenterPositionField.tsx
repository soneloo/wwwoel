'use client'

import { useFormFields } from '@payloadcms/ui'
import type { UIFieldClientComponent } from 'payload'
import { useEffect, useId, useRef, useState } from 'react'

import { useElementLayout } from './elementLayout'

export const CenterPositionField: UIFieldClientComponent = ({ path }) => {
  const base = path.replace(/\.center$/, '')
  const layout = useElementLayout(path)
  const dispatch = useFormFields(([, formDispatch]) => formDispatch)
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const center = (axis: 'X' | 'Y') => {
    dispatch({ type: 'UPDATE', path: `${base}.${layout}${axis}`, value: 50 })
  }

  return (
    <div className="center-position" ref={rootRef}>
      <button
        type="button"
        className={open ? 'is-active' : ''}
        aria-expanded={open}
        aria-controls={titleId}
        onClick={() => setOpen((current) => !current)}
      >
        Wyśrodkuj
      </button>
      {open ? (
        <div className="axis-window" role="dialog" aria-labelledby={titleId}>
          <span className="axis-window__tail" />
          <div className="axis-window__bar">
            <span id={titleId}>Na środek</span>
            <button type="button" aria-label="Zamknij" onClick={() => setOpen(false)}>
              ×
            </button>
          </div>
          <div className="axis-window__actions">
            <button type="button" onClick={() => center('X')}>
              X
            </button>
            <button type="button" onClick={() => center('Y')}>
              Y
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
