'use client'

import { useFormFields } from '@payloadcms/ui'
import type { UIFieldClientComponent } from 'payload'
import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

type Layout = 'phone' | 'wide'

type PreviewItem = {
  index: number
  name: string
  x: number
  y: number
  size: number
  unit: string
}

const SCREEN = { phone: 360, wide: 220 }
const REFERENCE = { phone: 390, wide: 1280 }

export const ScenePreviewField: UIFieldClientComponent = () => {
  const [layout, setLayout] = useState<Layout>('wide')
  const dispatch = useFormFields(([, formDispatch]) => formDispatch)
  const fields = useFormFields(([formFields]) => formFields)
  const screenRef = useRef<HTMLDivElement>(null)
  const dragging = useRef<number | null>(null)
  const last = useRef<{ x: number; y: number } | null>(null)
  const count = fields.elements?.rows?.length ?? 0
  const items = Array.from({ length: count }, (_, index) => readItem(fields, index, layout))
  const screen = SCREEN[layout]
  const lowest = items.reduce((max, item) => Math.max(max, (item.y / 100) * screen + 36), screen)

  const move = (index: number, event: ReactPointerEvent<HTMLButtonElement>) => {
    const screenBox = screenRef.current?.getBoundingClientRect()
    if (!screenBox || screenBox.width === 0 || screenBox.height === 0) return
    const x = Math.round(((event.clientX - screenBox.left) / screenBox.width) * 100)
    const y = Math.round(((event.clientY - screenBox.top) / screenBox.height) * 100)
    if (last.current?.x === x && last.current?.y === y) return
    last.current = { x, y }
    const prefix = layout === 'phone' ? 'phone' : 'wide'
    dispatch({ type: 'UPDATE', path: `elements.${index}.${prefix}X`, value: x })
    dispatch({ type: 'UPDATE', path: `elements.${index}.${prefix}Y`, value: y })
  }

  return (
    <div className={`scene-preview scene-preview--${layout}`}>
      <div className="scene-preview__switch">
        <button type="button" className={layout === 'phone' ? 'is-active' : ''} onClick={() => setLayout('phone')}>
          Telefon
        </button>
        <button type="button" className={layout === 'wide' ? 'is-active' : ''} onClick={() => setLayout('wide')}>
          Szeroki ekran
        </button>
      </div>
      <p className="scene-preview__hint">Przeciągnij element. Linia to dół pierwszego ekranu, poniżej jest więcej niż 100.</p>
      <div className="scene-preview__canvas" style={{ minHeight: lowest + 28 }}>
        <div ref={screenRef} className="scene-preview__screen" style={{ height: screen }} />
        {items.map((item) => (
          <button
            key={item.index}
            type="button"
            className="scene-preview__box"
            style={{
              left: `${item.x}%`,
              top: `calc(${item.y} * var(--screen) / 100)`,
              zIndex: item.index + 1,
              ...boxWidth(item, layout),
            }}
            onPointerDown={(event) => {
              dragging.current = item.index
              last.current = null
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerMove={(event) => {
              if (dragging.current !== item.index) return
              move(item.index, event)
            }}
            onPointerUp={() => {
              if (dragging.current === item.index) dragging.current = null
            }}
          >
            {item.name}
          </button>
        ))}
        {items.length === 0 ? <p className="scene-preview__empty">Dodaj element, żeby ustawić go tutaj.</p> : null}
      </div>
    </div>
  )
}

function readItem(
  fields: { [path: string]: { value?: unknown } | undefined },
  index: number,
  layout: Layout,
): PreviewItem {
  const prefix = `elements.${index}`
  const axis = layout === 'phone' ? 'phone' : 'wide'
  return {
    index,
    name: text(fields[`${prefix}.name`]?.value) || `Element ${index + 1}`,
    x: numberValue(fields[`${prefix}.${axis}X`]?.value, 50),
    y: numberValue(fields[`${prefix}.${axis}Y`]?.value, 50),
    size: numberValue(fields[`${prefix}.${axis}SizeValue`]?.value, 190),
    unit: text(fields[`${prefix}.${axis}SizeUnit`]?.value) || 'px',
  }
}

function boxWidth(item: PreviewItem, layout: Layout): { width: string } {
  if (item.unit === 'vw') return { width: `${item.size}%` }
  if (item.unit === 'vh') return { width: `calc(${item.size} * var(--screen) / 100)` }
  return { width: `${(item.size / REFERENCE[layout]) * 100}%` }
}

function numberValue(value: unknown, fallback: number) {
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function text(value: unknown) {
  return typeof value === 'string' ? value : ''
}
