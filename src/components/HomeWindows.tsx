'use client'

import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export type Placement = 'right' | 'left' | 'top' | 'bottom'

export type WindowData = {
  key: string
  label: string
  triggerImage?: string | null
  triggerSizeValue?: number | null
  triggerSizeUnit?: string | null
  width: number
  height: number
  placement: Placement
  body: ReactNode
}

const GAP = 22
const EDGE = 8
const MOBILE_BREAKPOINT = 640

export function HomeWindows({ windows }: { windows: WindowData[] }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  // Open windows, last = top-most.
  const [stack, setStack] = useState<string[]>([])

  const bringToFront = useCallback((key: string) => {
    setStack((s) => (s[s.length - 1] === key ? s : [...s.filter((k) => k !== key), key]))
  }, [])

  const close = useCallback((key: string) => {
    setStack((s) => s.filter((k) => k !== key))
  }, [])

  const onTrigger = (key: string) => {
    setStack((s) => (s.includes(key) ? [] : [key]))
  }

  return (
    <div ref={rootRef} className="stage">
      {windows.map((w, i) => (
        <button
          key={w.key}
          ref={(el) => {
            triggerRefs.current[w.key] = el
          }}
          type="button"
          className={`trigger trigger--slot-${i}${w.triggerImage ? ' trigger--image' : ''}${stack.includes(w.key) ? ' is-open' : ''}`}
          style={{ width: `${w.triggerSizeValue || 190}${w.triggerSizeUnit || 'px'}` }}
          onClick={() => onTrigger(w.key)}
        >
          {w.triggerImage ? <img src={w.triggerImage} alt={w.label} /> : <span>{w.label}</span>}
        </button>
      ))}

      {windows.map((w) => {
        // DOM order stays fixed; only z-index follows the stack, so open windows never remount.
        const depth = stack.indexOf(w.key)
        if (depth === -1) return null
        return (
          <Bubble
            key={w.key}
            data={w}
            zIndex={100 + depth}
            rootRef={rootRef}
            trigger={triggerRefs.current[w.key] ?? null}
            onFocus={() => bringToFront(w.key)}
            onClose={() => close(w.key)}
          />
        )
      })}
    </div>
  )
}

type Layout = {
  left: number
  top: number
  width: number
  height: number
  placement: Placement
  tail: number
}

function Bubble({
  data,
  zIndex,
  rootRef,
  trigger,
  onFocus,
  onClose,
}: {
  data: WindowData
  zIndex: number
  rootRef: React.RefObject<HTMLDivElement | null>
  trigger: HTMLElement | null
  onFocus: () => void
  onClose: () => void
}) {
  const [layout, setLayout] = useState<Layout | null>(null)

  const measure = useCallback(() => {
    const root = rootRef.current
    if (!root || !trigger) return
    setLayout(computeLayout(trigger.getBoundingClientRect(), root.getBoundingClientRect(), data))
  }, [rootRef, trigger, data])

  useLayoutEffect(measure, [measure])

  useEffect(() => {
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  if (!layout) return null

  return (
    <div
      className={`bubble bubble--${layout.placement}`}
      role="dialog"
      aria-label={data.label}
      style={{
        left: layout.left,
        top: layout.top,
        width: layout.width,
        height: layout.height,
        zIndex,
        ['--tail' as string]: `${layout.tail}px`,
      }}
      onPointerDown={onFocus}
    >
      <span className="bubble-tail" aria-hidden />
      <button type="button" className="bubble-close" onClick={onClose} aria-label="Zamknij">
        ×
      </button>
      <div className="bubble-body">{data.body}</div>
    </div>
  )
}

function computeLayout(t: DOMRect, root: DOMRect, data: WindowData): Layout {
  const mobile = window.innerWidth < MOBILE_BREAKPOINT
  const placement: Placement = mobile ? 'bottom' : data.placement
  const width = Math.min(data.width, root.width - EDGE * 2)
  const height = mobile ? Math.min(data.height, window.innerHeight * 0.7) : data.height

  const x = t.left - root.left
  const y = t.top - root.top
  const cx = x + t.width / 2
  const cy = y + t.height / 2

  let left: number
  let top: number
  switch (placement) {
    case 'right':
      left = x + t.width + GAP
      top = cy - height / 2
      break
    case 'left':
      left = x - width - GAP
      top = cy - height / 2
      break
    case 'top':
      left = cx - width / 2
      top = y - height - GAP
      break
    default:
      left = cx - width / 2
      top = y + t.height + GAP
  }

  left = clamp(left, EDGE, root.width - width - EDGE)
  top = Math.max(top, EDGE - root.top - window.scrollY)

  const horizontal = placement === 'left' || placement === 'right'
  const tail = horizontal ? clamp(cy - top, 18, height - 18) : clamp(cx - left, 18, width - 18)

  return { left, top, width, height, placement, tail }
}

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), Math.max(min, max))
}
