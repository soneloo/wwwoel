import { createCanvas } from '@napi-rs/canvas'

// drizzle-kit (loaded by Payload's dev schema push) adds enumerable Array.prototype
// extensions, and pdf.js refuses to load while any exist.
function hideArrayPrototypeExtensions() {
  for (const key in []) {
    Object.defineProperty(Array.prototype, key, { enumerable: false })
  }
}

export async function renderPdfCover(pdf: Buffer, width = 800): Promise<Buffer> {
  hideArrayPrototypeExtensions()
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  const task = pdfjs.getDocument({ data: new Uint8Array(pdf), verbosity: 0 })
  const doc = await task.promise

  try {
    const page = await doc.getPage(1)
    const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width })
    const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height))
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    await page.render({
      canvas: canvas as unknown as HTMLCanvasElement,
      canvasContext: ctx as unknown as CanvasRenderingContext2D,
      viewport,
    }).promise

    return canvas.toBuffer('image/png')
  } finally {
    await task.destroy()
  }
}
