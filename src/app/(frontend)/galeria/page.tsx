import Link from 'next/link'

import { mediaUrl } from '@/lib/media'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export default async function GalleryPage() {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'items',
    sort: '_order',
    depth: 1,
    limit: 200,
    select: { title: true, image: true, caption: true },
  })

  return (
    <div className="page gallery-page">
      <Link href="/" className="back">
        ← strona główna
      </Link>
      <h2 className="page-title">galeria</h2>

      {docs.length === 0 ? <p className="muted">Brak itemów — dodaj je w panelu.</p> : null}

      <ul className="gallery">
        {docs.map((item) => {
          const src = mediaUrl(item.image)
          return (
            <li key={item.id}>
              <Link href={`/galeria/${item.id}`} className="gallery-item" aria-label={item.title}>
                <div className="gallery-img">{src ? <img src={src} alt={item.title} /> : null}</div>
                {item.caption ? <span className="gallery-caption">{item.caption}</span> : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
