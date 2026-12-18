import { DatabaseSync } from 'node:sqlite'
import { getPayload } from 'payload'

import config from '../src/payload.config'
import type { Window } from '../src/payload-types'

type Block = NonNullable<Window['content']>[number]

const PLACEMENTS = ['right', 'left', 'top', 'bottom'] as const

const LEGACY = [
  {
    key: 'window1',
    name: 'chi',
    phoneX: 12,
    phoneY: 18,
    wideX: 18,
    wideY: 22,
  },
  {
    key: 'window2',
    name: 'Earth',
    phoneX: 50,
    phoneY: 50,
    wideX: 50,
    wideY: 50,
  },
  {
    key: 'window3',
    name: 'Venus',
    phoneX: 86,
    phoneY: 14,
    wideX: 88,
    wideY: 22,
  },
] as const

const db = new DatabaseSync('oel.db')
const home = db.prepare('SELECT * FROM home LIMIT 1').get() as Record<string, unknown>
const texts = db.prepare('SELECT * FROM home_blocks_text').all() as Record<string, unknown>[]
const images = db.prepare('SELECT * FROM home_blocks_image').all() as Record<string, unknown>[]
const pdfs = db.prepare('SELECT * FROM home_blocks_pdf').all() as Record<string, unknown>[]

function blocksFor(key: string): NonNullable<Window['content']> {
  const path = `${key}.content`
  const rows: { order: number; block: Block }[] = [
    ...texts
      .filter((row) => row._path === path)
      .map((row) => ({
        order: Number(row._order),
        block: {
          blockType: 'text' as const,
          content: typeof row.content === 'string' ? JSON.parse(row.content) : row.content,
        },
      })),
    ...images
      .filter((row) => row._path === path)
      .map((row) => ({
        order: Number(row._order),
        block: {
          blockType: 'image' as const,
          image: Number(row.image_id),
          caption: typeof row.caption === 'string' ? row.caption : undefined,
        },
      })),
    ...pdfs
      .filter((row) => row._path === path)
      .map((row) => ({
        order: Number(row._order),
        block: {
          blockType: 'pdf' as const,
          file: Number(row.file_id),
          height: Number(row.height ?? 360),
        },
      })),
  ]
  return rows.sort((a, b) => a.order - b.order).map((row) => row.block)
}

const payload = await getPayload({ config })

const existing = await payload.find({ collection: 'windows', limit: 100, depth: 0 })
for (const doc of existing.docs) {
  await payload.delete({ collection: 'windows', id: doc.id })
}

const elements = []

for (const legacy of LEGACY) {
  const placement = String(home[`${legacy.key}_placement`] ?? 'right')
  const created = await payload.create({
    collection: 'windows',
    data: {
      name: legacy.name,
      width: Number(home[`${legacy.key}_width`] ?? 320),
      height: Number(home[`${legacy.key}_height`] ?? 360),
      placement: PLACEMENTS.includes(placement as (typeof PLACEMENTS)[number])
        ? (placement as (typeof PLACEMENTS)[number])
        : 'right',
      content: blocksFor(legacy.key),
    },
  })

  elements.push({
    name: legacy.name,
    image: home[`${legacy.key}_trigger_image_id`] ?? undefined,
    kind: 'graphic' as const,
    phoneWidth: Number(home[`${legacy.key}_trigger_size_value`] ?? 190),
    phoneSizeUnit: (home[`${legacy.key}_trigger_unit`] as 'px' | 'vw' | 'vh') || 'px',
    wideWidth: Number(home[`${legacy.key}_trigger_size_value`] ?? 190),
    wideSizeUnit: (home[`${legacy.key}_trigger_unit`] as 'px' | 'vw' | 'vh') || 'px',
    phoneX: legacy.phoneX,
    phoneY: legacy.phoneY,
    wideX: legacy.wideX,
    wideY: legacy.wideY,
    shape: 'rect' as const,
    transparent: true,
    action: 'window' as const,
    window: created.id,
    labelOffsetX: 0,
    labelOffsetY: 0,
    labelAction: 'none' as const,
  })
}

await payload.updateGlobal({
  slug: 'home',
  data: { elements },
})

console.log(
  'migrated',
  elements.map((element) => element.name).join(', '),
)
process.exit(0)
