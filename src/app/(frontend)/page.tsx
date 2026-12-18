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
  for (const element of source) {
    remember(windows, element.window)
    remember(windows, element.labelWindow)
  }

  const elements: SceneElement[] = source.map((element, index) => ({
    id: element.id || `element-${index}`,
    name: element.name,
    image: mediaUrl(element.image),
    phoneSize: `${element.phoneSizeValue || 190}${element.phoneSizeUnit || 'px'}`,
    wideSize: `${element.wideSizeValue || 190}${element.wideSizeUnit || 'px'}`,
    phoneX: element.phoneX,
    phoneY: element.phoneY,
    wideX: element.wideX,
    wideY: element.wideY,
    shape: element.shape || 'rect',
    transparent: element.transparent !== false,
    background: element.background,
    borderColor: element.borderColor,
    borderWidth: element.borderWidth,
    body: element.image ? undefined : <WindowContent blocks={element.content as ContentBlocks | null} />,
    action: resolveAction(element.action, element.page, element.url, element.window),
    label: element.label,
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
