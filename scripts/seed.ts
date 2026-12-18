/**
 * Demo content. Run with: npm run seed
 * Wipes items, publications and media first.
 */
import { createCanvas } from '@napi-rs/canvas'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const payload = await getPayload({ config })

const COLORS = ['#ff6b4a', '#2b50ff', '#1db954', '#ffcc00', '#c03aff', '#00b3b3', '#ff3d8b']

function png(w: number, h: number, text: string, color: string): Buffer {
  const canvas = createCanvas(w, h)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = color
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#111'
  ctx.font = `bold ${Math.round(Math.min(w, h) / 6)}px monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, w / 2, h / 2)
  return canvas.toBuffer('image/png')
}

function svg(): Buffer {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">
      <rect width="300" height="200" fill="#efece4"/>
      <circle cx="90" cy="100" r="60" fill="#2b50ff"/>
      <path d="M170 160 L230 40 L290 160 Z" fill="#ff6b4a" stroke="#111" stroke-width="3"/>
    </svg>`,
  )
}

function pdf(pages: string[]): Buffer {
  const objects: string[] = []
  const pageIds = pages.map((_, i) => 4 + i * 2)
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>'
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'
  pages.forEach((text, i) => {
    const id = pageIds[i]!
    const stream = `BT /F1 48 Tf 60 700 Td (${text}) Tj ET 4 w 60 650 m 535 650 l S`
    objects[id] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${id + 1} 0 R >>`
    objects[id + 1] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
  })

  let out = '%PDF-1.4\n'
  const offsets: number[] = []
  for (let i = 1; i < objects.length; i++) {
    offsets[i] = out.length
    out += `${i} 0 obj\n${objects[i]}\nendobj\n`
  }
  const xref = out.length
  out += `xref\n0 ${objects.length}\n0000000000 65535 f \n`
  for (let i = 1; i < objects.length; i++) out += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  out += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return Buffer.from(out, 'latin1')
}

const file = (data: Buffer, name: string, mimetype: string) => ({ data, name, mimetype, size: data.length })

async function image(w: number, h: number, text: string, i: number) {
  return payload.create({
    collection: 'media',
    data: { alt: text },
    file: file(png(w, h, text, COLORS[i % COLORS.length]!), `${text.replace(/\W+/g, '-')}-${i}.png`, 'image/png'),
  })
}

for (const collection of ['windows', 'items', 'publications', 'media'] as const) {
  await payload.delete({ collection, where: { id: { exists: true } } })
}

const vector = await payload.create({
  collection: 'media',
  data: { alt: 'wektor' },
  file: file(svg(), 'vector.svg', 'image/svg+xml'),
})
const embedded = await payload.create({
  collection: 'publications',
  data: { title: 'Demo', publishedAt: new Date(2026, 0, 1).toISOString() },
  file: file(pdf(['Strona 1', 'Strona 2', 'Strona 3', 'Strona 4']), 'demo.pdf', 'application/pdf'),
})
const photo = await image(800, 500, 'raster', 0)

const paragraph = (text: string) => ({
  root: {
    type: 'root',
    direction: 'ltr' as const,
    format: '' as const,
    indent: 0,
    version: 1,
    children: [
      {
        type: 'paragraph',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        children: [{ type: 'text', version: 1, text, detail: 0, format: 0, mode: 'normal', style: '' }],
      },
    ],
  },
})

const chi = await payload.create({
  collection: 'windows',
  data: {
    name: 'chi',
    width: 360,
    height: 380,
    placement: 'right',
    content: [
      { blockType: 'text', content: paragraph('To jest okienko-dymek. Kliknij inne elementy — to ostatnio kliknięte jest na wierzchu.') },
      { blockType: 'image', image: photo.id, caption: 'grafika rastrowa' },
    ],
  },
})
const earth = await payload.create({
  collection: 'windows',
  data: {
    name: 'Earth',
    width: 420,
    height: 520,
    placement: 'left',
    content: [
      { blockType: 'text', content: paragraph('Osadzony PDF — przewijaj scrollem albo strzałkami.') },
      { blockType: 'pdf', file: embedded.id, height: 400 },
    ],
  },
})
const venus = await payload.create({
  collection: 'windows',
  data: {
    name: 'Venus',
    width: 320,
    height: 300,
    placement: 'bottom',
    content: [{ blockType: 'image', image: vector.id, caption: 'SVG' }],
  },
})

await payload.updateGlobal({
  slug: 'home',
  data: {
    title: 'OEL',
    elements: [
      {
        name: 'chi',
        image: photo.id,
        kind: 'graphic',
        phoneWidth: 300,
        phoneSizeUnit: 'px',
        wideWidth: 300,
        wideSizeUnit: 'px',
        phoneX: 12,
        phoneY: 18,
        wideX: 18,
        wideY: 22,
        action: 'window',
        window: chi.id,
        labelOffsetX: 0,
        labelOffsetY: 0,
        labelAction: 'none',
      },
      {
        name: 'Earth',
        image: photo.id,
        kind: 'graphic',
        phoneWidth: 300,
        phoneSizeUnit: 'px',
        wideWidth: 300,
        wideSizeUnit: 'px',
        phoneX: 50,
        phoneY: 50,
        wideX: 50,
        wideY: 50,
        action: 'window',
        window: earth.id,
        labelOffsetX: 0,
        labelOffsetY: 0,
        labelAction: 'none',
      },
      {
        name: 'Venus',
        image: vector.id,
        kind: 'graphic',
        phoneWidth: 78,
        phoneSizeUnit: 'px',
        wideWidth: 78,
        wideSizeUnit: 'px',
        phoneX: 86,
        phoneY: 14,
        wideX: 88,
        wideY: 22,
        action: 'window',
        window: venus.id,
        labelOffsetX: 0,
        labelOffsetY: 0,
        labelAction: 'none',
      },
    ],
  },
})

const subitems = [
  { w: 400, h: 560, label: 'alladin type trousers', note: 'STRADIVARIUS' },
  { w: 500, h: 500, label: 'basic zipped bag', note: 'REEBOK' },
  { w: 420, h: 560, label: 'basic top', note: "VICTORIA'S SECRET" },
  { w: 300, h: 640, label: 'model size 170', note: '' },
  { w: 300, h: 380, label: 'socks', note: 'UNIQLO' },
  { w: 700, h: 420, label: 'shoes - sweet mary jane model', note: 'ZAXY' },
  { w: 0, h: 0, label: 'scarf - rare from Lombok', note: '' },
]

for (let n = 1; n <= 5; n++) {
  const main = await image(600, 900, `look ${n}`, n)
  const subs = []
  for (const [i, s] of subitems.entries()) {
    subs.push({
      image: s.w ? (await image(s.w, s.h, `i${i + 1}`, n + i + 1)).id : null,
      label: s.label,
      note: s.note,
      size: 'auto' as const,
      column: 'auto' as const,
    })
  }
  await payload.create({
    collection: 'items',
    data: { title: `Look ${n}`, image: main.id, caption: n % 2 ? `look nr ${n}` : undefined, subitems: subs },
  })
}

for (let n = 1; n <= 6; n++) {
  const data = pdf([`Zin nr ${n}`, 'Strona 2'])
  await payload.create({
    collection: 'publications',
    data: { title: `Zin nr ${n}`, publishedAt: new Date(2026, n, 1).toISOString() },
    file: file(data, `zin-${n}.pdf`, 'application/pdf'),
  })
}

payload.logger.info('Seed gotowy')
process.exit(0)
