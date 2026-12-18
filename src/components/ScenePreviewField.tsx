'use client'

import { useFormFields } from '@payloadcms/ui'
import type { UIFieldClientComponent } from 'payload'
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

import { elementKey, setElementLayout, type ElementLayout } from './elementLayout'

type Layout = ElementLayout

type PreviewItem = {
  index: number
  name: string
  x: number
  y: number
  width: number | null
  height: number | null
  unit: string
}

const SCREEN = { phone: 360, wide: 220 }
const REFERENCE = { phone: 390, wide: 1280 }
const VIEW_H = { phone: 844, wide: 800 }
const openListeners = new Set<(id: string) => void>()

function claimPreview(id: string) {
  for (const listener of openListeners) listener(id)
}

function rowIndex(path: string) {
  const match = /(?:^|\.)elements\.(\d+)(?:\.|$)/.exec(path)
  return match ? Number(match[1]) : -1
}

export const ScenePreviewField: UIFieldClientComponent = ({ path }) => {
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [layout, setLayout] = useState<Layout>('wide')

  useEffect(() => {
    const listener = (id: string) => {
      if (id !== path) setOpen(false)
    }
    openListeners.add(listener)
    return () => {
      openListeners.delete(listener)
    }
  }, [path])

  useLayoutEffect(() => {
    setElementLayout(elementKey(path), layout)
    const row = rootRef.current?.closest('.array-field__row')
    if (row instanceof HTMLElement) row.dataset.layout = layout
  }, [layout, path])

  return (
    <div ref={rootRef} className={`scene-preview scene-preview--${layout}${open ? ' is-open' : ''}`}>
      <div className="scene-preview__switch">
        <button type="button" className={layout === 'phone' ? 'is-active' : ''} onClick={() => setLayout('phone')}>
          Telefon
        </button>
        <button type="button" className={layout === 'wide' ? 'is-active' : ''} onClick={() => setLayout('wide')}>
          Szeroki ekran
        </button>
        {open ? (
          <button type="button" onClick={() => setOpen(false)}>
            Zwiń
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              claimPreview(path)
              setOpen(true)
            }}
          >
            Rozwiń okno poglądowe
          </button>
        )}
      </div>
      {open ? (
        <SceneCanvas layout={layout} current={rowIndex(path)} />
      ) : (
        <p className="scene-preview__hint">
          X może być ujemne albo większe niż 100.
        </p>
      )}
    </div>
  )
}

function SceneCanvas({ layout, current }: { layout: Layout; current: number }) {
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
    <>
      <p className="scene-preview__hint">
        Ramka to ten element. Przeciągnij dowolny. Linia to dół pierwszego ekranu.
      </p>
      <div className="scene-preview__canvas" style={{ minHeight: lowest + 28 }}>
        <div ref={screenRef} className="scene-preview__screen" style={{ height: screen }} />
        {items.map((item) => (
          <button
            key={item.index}
            type="button"
            className={`scene-preview__box${item.index === current ? ' is-current' : ''}`}
            style={{
              left: `${item.x}%`,
              top: `calc(${item.y} * var(--screen) / 100)`,
              zIndex: item.index === current ? count + 2 : item.index + 1,
              ...boxSize(item, layout),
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
    </>
  )
}

function readItem(
  fields: { [path: string]: { value?: unknown; rows?: unknown[] } | undefined },
  index: number,
  layout: Layout,
): PreviewItem {
  const prefix = `elements.${index}`
  const axisName = layout === 'phone' ? 'phone' : 'wide'
  return {
    index,
    name: text(fields[`${prefix}.name`]?.value) || `Element ${index + 1}`,
    x: numberValue(fields[`${prefix}.${axisName}X`]?.value, 50),
    y: numberValue(fields[`${prefix}.${axisName}Y`]?.value, 50),
    width: optionalNumber(fields[`${prefix}.${axisName}Width`]?.value),
    height: optionalNumber(fields[`${prefix}.${axisName}Height`]?.value),
    unit: text(fields[`${prefix}.${axisName}SizeUnit`]?.value) || 'px',
  }
}

function boxSize(item: PreviewItem, layout: Layout): { width: string; height: string; minWidth?: string } {
  return {
    width: item.width == null ? 'max-content' : lengthOf(item.width, item.unit, layout, 'width'),
    height: item.height == null ? 'auto' : lengthOf(item.height, item.unit, layout, 'height'),
    minWidth: item.width == null ? '48px' : undefined,
  }
}

function lengthOf(size: number, unit: string, layout: Layout, axisName: 'width' | 'height') {
  if (axisName === 'width') {
    if (unit === 'vw') return `${size}%`
    if (unit === 'vh') return `calc(${size} * var(--screen) / 100)`
    return `${(size / REFERENCE[layout]) * 100}%`
  }
  if (unit === 'vh') return `calc(${size} * var(--screen) / 100)`
  if (unit === 'vw') return `calc(${size} * 1cqw)`
  return `calc(${size} / ${VIEW_H[layout]} * var(--screen))`
}

function optionalNumber(value: unknown) {
  if (value == null || value === '') return null
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function numberValue(value: unknown, fallback: number) {
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function text(value: unknown) {
  return typeof value === 'string' ? value : ''
}
