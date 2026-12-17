import Link from 'next/link'

import { HomeWindows, type WindowData } from '@/components/HomeWindows'
import { WindowContent } from '@/components/WindowContent'
import { WINDOW_KEYS } from '@/globals/Home'
import { mediaUrl } from '@/lib/media'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const payload = await getPayloadClient()
  const home = await payload.findGlobal({ slug: 'home', depth: 2 })

  const windows: WindowData[] = WINDOW_KEYS.map((key, i) => {
    const w = home[key]
    return {
      key,
      label: w?.label || `element ${i + 1}`,
      triggerImage: mediaUrl(w?.triggerImage),
      triggerSizeValue: w?.triggerSizeValue,
      triggerSizeUnit: w?.triggerUnit,
      width: w?.width ?? 380,
      height: w?.height ?? 420,
      placement: w?.placement ?? 'right',
      body: <WindowContent blocks={w?.content} />,
    }
  })

  return (
    <div className="home">
      {/* <h1 className="big-title">{home.title || 'OEL'}</h1> */}
      <header className="oel-header">
        <img className='oel-stripes' src="/oel-stripes.svg" />
        <img className='oel-wordmark' src="/oel-wordmark.svg" alt={home.title || 'On Earth Life'} />
      </header>
      <HomeWindows windows={windows} />
      <nav className="corner-nav">
        <Link href="/galeria">galeria</Link>
        <Link href="/publikacje">publikacje</Link>
      </nav>
    </div>
  )
}
