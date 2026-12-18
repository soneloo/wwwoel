'use client'

import { useRouter } from 'next/navigation'
import { createContext, type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export type Placement = 'right' | 'left' | 'top' | 'bottom'

export type SceneAction =
  | { type: 'none' }
  | { type: 'internal'; href: string }
  | { type: 'external'; href: string }
  | { type: 'window'; id: number }

export type SceneElement = {
  id: string
  name: string
  image?: string | null
  phoneSize: string
  phoneSizeH: string
  wideSize: string
  wideSizeH: string
  phoneImgW: string
  phoneImgH: string
  wideImgW: string
  wideImgH: string
  graphic: boolean
  phoneX: number
  phoneY: number
  wideX: number
  wideY: number
  shape: 'rect' | 'circle'
  transparent: boolean
  background?: string | null
  borderColor?: string | null
  borderWidth?: number | null
  body?: ReactNode
  action: SceneAction
  label?: string | null
  labelOffsetX: number
  labelOffsetY: number
  labelAction: SceneAction
}

export type SceneWindow = {
  id: number
  name: string
  width: number
  height: number
  placement: Placement
  body: ReactNode
}

export const WindowOpenContext = createContext<(id: number, anchor: HTMLElement) => void>(() => {})

const GAP = 22
const EDGE = 8
const SCENE_TAIL = 64
const SCENE_BREAKPOINT = 700

function firstScreenHeight() {
  return window.innerHeight * (window.matchMedia(`(max-width: ${SCENE_BREAKPOINT}px)`).matches ? 0.8 : 0.7)
}

export function HomeWindows({
  elements,
  windows,
}: {
  elements: SceneElement[]
  windows: SceneWindow[]
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const anchorRefs = useRef<Record<string, HTMLElement | null>>({})
  const [stack, setStack] = useState<{ id: number; anchor: string }[]>([])

  const focusWindow = useCallback((id: number, anchor: string) => {
    setStack((current) => {
      const top = current[current.length - 1]
      if (top?.id === id && top.anchor === anchor) return current.filter((item) => item.id !== id)
      return [...current.filter((item) => item.id !== id), { id, anchor }]
    })
  }, [])

  const close = useCallback((id: number) => {
    setStack((current) => current.filter((item) => item.id !== id))
  }, [])

  const bringToFront = useCallback((id: number) => {
    setStack((current) => {
      const item = current.find((entry) => entry.id === id)
      if (!item || current[current.length - 1]?.id === id) return current
      return [...current.filter((entry) => entry.id !== id), item]
    })
  }, [])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return

    const fit = () => {
      const screen = firstScreenHeight()
      let bottom = screen
      for (const node of root.querySelectorAll<HTMLElement>('.scene-item')) {
        bottom = Math.max(bottom, node.offsetTop + node.offsetHeight / 2 + SCENE_TAIL)
      }
      const next = `${Math.ceil(bottom)}px`
      if (root.style.minHeight !== next) root.style.minHeight = next
    }

    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(root)
    for (const node of root.querySelectorAll('.scene-item')) observer.observe(node)
    window.addEventListener('resize', fit)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', fit)
      root.style.minHeight = ''
    }
  }, [elements])

  const openFromText = useCallback(
    (id: number, anchor: HTMLElement) => {
      const key = anchor.id || `text-${id}`
      if (!anchor.id) anchor.id = key
      anchorRefs.current[key] = anchor
      focusWindow(id, key)
    },
    [focusWindow],
  )

  return (
    <WindowOpenContext.Provider value={openFromText}>
    <div ref={rootRef} className="stage">
      {elements.map((element, index) => (
        <SceneItem
          key={element.id}
          element={element}
          layer={index + 1}
          anchorRefs={anchorRefs}
          onOpen={focusWindow}
        />
      ))}

      {windows.map((windowData) => {
        const depth = stack.findIndex((item) => item.id === windowData.id)
        if (depth === -1) return null
        const anchor = stack[depth]?.anchor ?? ''
        return (
          <Bubble
            key={windowData.id}
            data={windowData}
            zIndex={100 + depth}
            rootRef={rootRef}
            trigger={anchorRefs.current[anchor] ?? null}
            onFocus={() => bringToFront(windowData.id)}
            onClose={() => close(windowData.id)}
          />
        )
      })}
    </div>
    </WindowOpenContext.Provider>
  )
}

function SceneItem({
  element,
  layer,
  anchorRefs,
  onOpen,
}: {
  element: SceneElement
  layer: number
  anchorRefs: React.RefObject<Record<string, HTMLElement | null>>
  onOpen: (id: number, anchor: string) => void
}) {
  const anchor = `el-${element.id}`
  const labelAnchor = `label-${element.id}`
  const style = {
    ['--x' as string]: `${element.wideX}%`,
    ['--y' as string]: String(element.wideY),
    ['--x-phone' as string]: `${element.phoneX}%`,
    ['--y-phone' as string]: String(element.phoneY),
    ['--size' as string]: element.wideSize,
    ['--size-h' as string]: element.wideSizeH,
    ['--size-phone' as string]: element.phoneSize,
    ['--size-h-phone' as string]: element.phoneSizeH,
    ['--img-w' as string]: element.wideImgW,
    ['--img-h' as string]: element.wideImgH,
    ['--img-w-phone' as string]: element.phoneImgW,
    ['--img-h-phone' as string]: element.phoneImgH,
    ['--box-ratio' as string]: element.wideSizeH === 'auto' ? '1' : 'auto',
    ['--box-ratio-phone' as string]: element.phoneSizeH === 'auto' ? '1' : 'auto',
    ['--layer' as string]: String(layer),
  }

  return (
    <div className="scene-item" style={style}>
      {element.graphic && element.image ? (
        <Hit
          action={element.action}
          anchor={anchor}
          className="scene-hit"
          label={element.name}
          anchorRefs={anchorRefs}
          onOpen={onOpen}
        >
          <img src={element.image} alt={element.name} />
        </Hit>
      ) : (
        <Hit
          action={element.action}
          anchor={anchor}
          className={`scene-hit scene-box${element.shape === 'circle' ? ' scene-box--circle' : ''}`}
          label={element.name}
          anchorRefs={anchorRefs}
          onOpen={onOpen}
          style={{
            background: element.transparent ? 'transparent' : element.background || '#ffffff',
            color: element.transparent ? 'var(--light)' : 'var(--ink)',
            borderWidth: element.borderWidth ? `${element.borderWidth}px` : undefined,
            borderStyle: element.borderWidth ? 'solid' : undefined,
            borderColor: element.borderWidth ? element.borderColor || '#111111' : undefined,
          }}
        >
          {element.body}
        </Hit>
      )}
      {element.graphic && element.label ? (
        <Hit
          action={element.labelAction}
          anchor={labelAnchor}
          className="scene-label"
          label={element.label}
          anchorRefs={anchorRefs}
          onOpen={onOpen}
          style={{
            ['--ox' as string]: `${element.labelOffsetX}px`,
            ['--oy' as string]: `${element.labelOffsetY}px`,
          }}
        >
          {element.label}
        </Hit>
      ) : null}
    </div>
  )
}

function Hit({
  action,
  anchor,
  className,
  label,
  anchorRefs,
  onOpen,
  style,
  children,
}: {
  action: SceneAction
  anchor: string
  className: string
  label: string
  anchorRefs: React.RefObject<Record<string, HTMLElement | null>>
  onOpen: (id: number, anchor: string) => void
  style?: React.CSSProperties
  children: ReactNode
}) {
  const router = useRouter()
  const linked = action.type !== 'none'
  const classes = `${className}${linked ? ' is-link' : ''}`
  const box = className.includes('scene-box')
  const setRef = (node: HTMLElement | null) => {
    anchorRefs.current[anchor] = node
  }

  const run = () => {
    if (action.type === 'window') onOpen(action.id, anchor)
    if (action.type === 'internal') router.push(action.href)
    if (action.type === 'external') window.open(action.href, '_blank', 'noopener,noreferrer')
  }

  if (box) {
    return (
      <div
        ref={setRef}
        className={classes}
        style={style}
        role={linked ? 'button' : undefined}
        tabIndex={linked ? 0 : undefined}
        onClick={(event) => {
          if (!linked) return
          if (event.target instanceof Element && event.target.closest('a, button, input, textarea, select, label')) return
          run()
        }}
        onKeyDown={(event) => {
          if (!linked) return
          if (event.key !== 'Enter' && event.key !== ' ') return
          event.preventDefault()
          run()
        }}
      >
        {children}
      </div>
    )
  }

  if (action.type === 'internal' || action.type === 'external') {
    return (
      <a
        ref={setRef}
        className={classes}
        href={action.href}
        style={style}
        aria-label={label}
        {...(action.type === 'external' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    )
  }

  if (action.type === 'window') {
    return (
      <button ref={setRef} type="button" className={classes} style={style} aria-label={label} onClick={run}>
        {children}
      </button>
    )
  }

  return (
    <div ref={setRef} className={classes} style={style}>
      {children}
    </div>
  )
}

function Bubble({
  data,
  zIndex,
  rootRef,
  trigger,
  onFocus,
  onClose,
}: {
  data: SceneWindow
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
    setLayout(
      computeLayout(trigger.getBoundingClientRect(), root.getBoundingClientRect(), {
        width: data.width,
        height: data.height,
        placement: data.placement,
      }),
    )
  }, [rootRef, trigger, data.width, data.height, data.placement])

  useLayoutEffect(measure, [measure])

  useEffect(() => {
    const root = rootRef.current
    window.addEventListener('resize', measure)
    const observer = root ? new ResizeObserver(measure) : null
    if (root && observer) observer.observe(root)
    return () => {
      window.removeEventListener('resize', measure)
      observer?.disconnect()
    }
  }, [measure, rootRef])

  if (!layout) return null

  return (
    <div
      className={`bubble bubble--${layout.placement}`}
      role="dialog"
      aria-label={data.name}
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

type Layout = {
  left: number
  top: number
  width: number
  height: number
  placement: Placement
  tail: number
}

function computeLayout(
  trigger: DOMRect,
  root: DOMRect,
  data: { width: number; height: number; placement: Placement },
): Layout {
  const mobile = window.innerWidth <= SCENE_BREAKPOINT
  const placement: Placement = mobile ? 'bottom' : data.placement
  const width = Math.min(data.width, root.width - EDGE * 2)
  const height = mobile ? Math.min(data.height, window.innerHeight * 0.7) : data.height

  const x = trigger.left - root.left
  const y = trigger.top - root.top
  const cx = x + trigger.width / 2
  const cy = y + trigger.height / 2

  let left: number
  let top: number
  switch (placement) {
    case 'right':
      left = x + trigger.width + GAP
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
      top = y + trigger.height + GAP
  }

  left = clamp(left, EDGE, root.width - width - EDGE)
  top = Math.max(top, EDGE)

  const horizontal = placement === 'left' || placement === 'right'
  const tail = horizontal ? clamp(cy - top, 18, height - 18) : clamp(cx - left, 18, width - 18)

  return { left, top, width, height, placement, tail }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max))
}
