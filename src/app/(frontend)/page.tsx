import Link from 'next/link'

import { HomeWindows, type SceneAction, type SceneElement, type SceneWindow } from '@/components/HomeWindows'
import { WindowContent, type ContentBlocks } from '@/components/WindowContent'
import { mediaUrl } from '@/lib/media'
import { safeExternalUrl } from '@/lib/pages'
import { getPayloadClient } from '@/lib/payload'
import type { Home, Window } from '@/payload-types'

export const dynamic = 'force-dynamic'

type Element = NonNullable<Home['elements']>[number]

export default async function HomePage() {
  const payload = await getPayloadClient()
  const home = await payload.findGlobal({ slug: 'home', depth: 2 })
  const source = home.elements ?? []

  const windows = new Map<number, SceneWindow>()
  const loaded = new Set<number>()
  for (const element of source) {
    remember(windows, element.window)
    remember(windows, element.labelWindow)
    if (element.window && typeof element.window === 'object') loaded.add(element.window.id)
    if (element.labelWindow && typeof element.labelWindow === 'object') loaded.add(element.labelWindow.id)
  }
  await loadTriggeredWindows(payload, windows, loaded, source)

  const elements: SceneElement[] = source.map((element, index) => ({
    id: element.id || `element-${index}`,
    name: element.name,
    image: mediaUrl(element.image),
    graphic: element.kind !== 'content',
    phoneSize: cssLength(element.phoneWidth, element.phoneSizeUnit),
    phoneSizeH: cssLength(element.phoneHeight, element.phoneSizeUnit),
    wideSize: cssLength(element.wideWidth, element.wideSizeUnit),
    wideSizeH: cssLength(element.wideHeight, element.wideSizeUnit),
    phoneImgW: element.phoneWidth == null ? 'auto' : '100%',
    phoneImgH: element.phoneHeight == null ? 'auto' : '100%',
    wideImgW: element.wideWidth == null ? 'auto' : '100%',
    wideImgH: element.wideHeight == null ? 'auto' : '100%',
    phoneX: element.phoneX,
    phoneY: element.phoneY,
    wideX: element.wideX,
    wideY: element.wideY,
    shape: element.shape || 'rect',
    transparent: element.transparent === true,
    background: element.background,
    borderColor: element.borderColor,
    borderWidth: element.borderWidth,
    body: element.kind === 'content' ? <WindowContent blocks={element.content as ContentBlocks | null} /> : undefined,
    action: resolveAction(element.action, element.page, element.url, element.window),
    label: element.kind === 'content' || element.showLabel !== true ? null : element.label,
    labelOffsetX: element.labelOffsetX ?? 0,
    labelOffsetY: element.labelOffsetY ?? 0,
    labelAction: resolveAction(element.labelAction, element.labelPage, element.labelUrl, element.labelWindow),
  }))

  return (
    <div className="home">
      <header className="oel-header">
        <img className="oel-stripes" src="/oel-stripes.svg" alt="" />
        <img className="oel-wordmark" src="/oel-wordmark.svg" alt={home.title || 'On Earth Life'} />
      </header>
      <HomeWindows elements={elements} windows={[...windows.values()]} />
      <nav className="corner-nav">
        <Link href="/galeria">galeria</Link>
        <Link href="/publikacje">publikacje</Link>
      </nav>
    </div>
  )
}

async function loadTriggeredWindows(
  payload: Awaited<ReturnType<typeof getPayloadClient>>,
  windows: Map<number, SceneWindow>,
  loaded: Set<number>,
  roots: unknown[],
) {
  const queue = [...roots]
  while (queue.length) {
    const ids = new Set<number>()
    for (const root of queue) collectWindowIds(root, ids)
    queue.length = 0
    const missing = [...ids].filter((id) => !loaded.has(id))
    if (!missing.length) return
    const found = await payload.find({
      collection: 'windows',
      depth: 2,
      limit: missing.length,
      where: { id: { in: missing } },
    })
    for (const doc of found.docs) {
      loaded.add(doc.id)
      remember(windows, doc)
      queue.push(doc.content)
    }
  }
}

function collectWindowIds(value: unknown, ids: Set<number>, seen = new WeakSet<object>()) {
  if (!value || typeof value !== 'object') return
  if (seen.has(value as object)) return
  seen.add(value as object)
  if (Array.isArray(value)) {
    for (const item of value) collectWindowIds(item, ids, seen)
    return
  }
  const record = value as { type?: string; fields?: { window?: unknown } }
  if (record.type === 'window-trigger') {
    const id = windowIdOf(record.fields?.window)
    if (id) ids.add(id)
  }
  for (const child of Object.values(record)) collectWindowIds(child, ids, seen)
}

function windowIdOf(value: unknown): number | null {
  if (typeof value === 'number') return value
  if (value && typeof value === 'object' && 'id' in value && typeof value.id === 'number') return value.id
  return null
}

function remember(windows: Map<number, SceneWindow>, value: Element['window']) {
  if (!value || typeof value !== 'object' || windows.has(value.id)) return
  windows.set(value.id, {
    id: value.id,
    name: value.name,
    width: value.width ?? 320,
    height: value.height ?? 360,
    placement: value.placement ?? 'right',
    body: <WindowContent blocks={value.content} />,
  })
}

function cssLength(value: number | null | undefined, unit: string | null | undefined) {
  if (value == null || !Number.isFinite(value)) return 'auto'
  return `${value}${unit || 'px'}`
}

function resolveAction(
  kind: Element['action'],
  page: string | null | undefined,
  url: string | null | undefined,
  window: number | Window | null | undefined,
): SceneAction {
  if (kind === 'internal' && page) return { type: 'internal', href: page }
  if (kind === 'external') {
    const safe = safeExternalUrl(url)
    if (safe) return { type: 'external', href: `/wyjscie?url=${encodeURIComponent(safe)}` }
  }
  if (kind === 'window' && window && typeof window === 'object') return { type: 'window', id: window.id }
  return { type: 'none' }
}
