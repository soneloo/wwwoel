import Link from 'next/link'

import { mediaUrl } from '@/lib/media'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

const dateFormat = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' })

export default async function PublicationsPage() {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'publications',
    sort: '-publishedAt',
    depth: 1,
    limit: 200,
  })

  return (
    <div className="page">
      <Link href="/" className="back">
        ← strona główna
      </Link>
      <h2 className="page-title">publikacje</h2>

      {docs.length === 0 ? <p className="muted">Brak publikacji — dodaj je w panelu.</p> : null}

      <ul className="shelf">
        {docs.map((pub) => {
          const cover = mediaUrl(pub.cover)
          return (
            <li key={pub.id} className="shelf-item">
              <a
                href={pub.url ?? '#'}
                download={pub.filename ?? true}
                className="shelf-cover"
                aria-label={`Pobierz: ${pub.title}`}
              >
                {cover ? <img src={cover} alt={pub.title} /> : <span>PDF</span>}
              </a>
              <span className="shelf-title">{pub.title}</span>
              <span className="shelf-meta">{dateFormat.format(new Date(pub.publishedAt))}</span>
              <a href={pub.url ?? '#'} download={pub.filename ?? true} className="shelf-download">
                pobierz ↓
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
