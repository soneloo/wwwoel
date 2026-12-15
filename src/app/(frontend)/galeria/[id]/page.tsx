import Link from 'next/link'
import { notFound } from 'next/navigation'

import type { Media } from '@/payload-types'
import { mediaUrl } from '@/lib/media'
import { getPayloadClient } from '@/lib/payload'
import { resolveTileSize, TILE_SIZES } from '@/lib/tiles'

export const dynamic = 'force-dynamic'

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayloadClient()
  const item = await payload.findByID({ collection: 'items', id, depth: 1 }).catch(() => null)
  if (!item) notFound()

  const main = mediaUrl(item.image)

  return (
    <div className="page item-page">
      <Link href="/galeria" className="back">
        ← galeria
      </Link>

      <div className="item-layout">
        <div className="item-main">{main ? <img src={main} alt={item.title} /> : null}</div>

        <div className="tiles">
          {(item.subitems ?? []).map((sub) => {
            const image = typeof sub.image === 'object' ? (sub.image as Media | null) : null
            const size = resolveTileSize({
              size: sub.size,
              hasImage: !!image?.url,
              width: image?.width,
              height: image?.height,
              textLength: `${sub.label ?? ''}${sub.note ?? ''}`.length,
            })
            const { cols, rows } = TILE_SIZES[size]
            const col = sub.column && sub.column !== 'auto' ? sub.column : 'auto'

            return (
              <div
                key={sub.id}
                className={`tile tile--${size}`}
                style={
                  {
                    '--cols': cols,
                    '--rows': rows,
                    '--col': col,
                    '--cols-m': cols >= 3 || size === 'text' ? 2 : 1,
                  } as React.CSSProperties
                }
              >
                {image?.url ? (
                  <div className="tile-img">
                    <img src={image.url} alt={image.alt ?? sub.label ?? ''} />
                  </div>
                ) : null}
                {sub.label || sub.note ? (
                  <div className="tile-text">
                    {sub.label ? <span className="tile-label">{sub.label}</span> : null}
                    {sub.note ? <span className="tile-note">{sub.note}</span> : null}
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
