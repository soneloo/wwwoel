'use client'

import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import { useCallback, useEffect, useRef, useState } from 'react'

type Props = {
  url: string
  height: number
}

export function PdfViewer({ url, height }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [ratio, setRatio] = useState(Math.SQRT2)
  const [current, setCurrent] = useState(1)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false
    let task: PDFDocumentLoadingTask | null = null

    ;(async () => {
      const pdfjs = await import('pdfjs-dist')
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'
      if (cancelled) return
      task = pdfjs.getDocument({ url })
      const loaded = await task.promise
      const first = await loaded.getPage(1)
      const viewport = first.getViewport({ scale: 1 })
      if (cancelled) return
      setRatio(viewport.height / viewport.width)
      setDoc(loaded)
    })().catch(() => {
      if (!cancelled) setError(true)
    })

    return () => {
      cancelled = true
      task?.destroy()
    }
  }, [url])

  const pageElement = (n: number) =>
    scrollRef.current?.querySelector<HTMLElement>(`[data-page="${n}"]`) ?? null

  const goTo = useCallback(
    (n: number) => {
      if (!doc) return
      const target = Math.min(Math.max(n, 1), doc.numPages)
      const el = pageElement(target)
      if (el && scrollRef.current) {
        scrollRef.current.scrollTo({ top: el.offsetTop, behavior: 'smooth' })
      }
    },
    [doc],
  )

  const onScroll = () => {
    const box = scrollRef.current
    const first = pageElement(1)
    if (!box || !first || !doc) return
    const step = first.offsetHeight + 8
    setCurrent(Math.min(doc.numPages, Math.round(box.scrollTop / step) + 1))
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault()
      goTo(current + 1)
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault()
      goTo(current - 1)
    }
  }

  if (error) {
    return (
      <p className="pdf-error">
        Nie udało się wczytać PDF. <a href={url}>Otwórz plik</a>
      </p>
    )
  }

  return (
    <div className="pdf">
      <div className="pdf-bar">
        <button type="button" onClick={() => goTo(current - 1)} disabled={!doc || current <= 1}>
          ↑
        </button>
        <span>{doc ? `${current} / ${doc.numPages}` : 'wczytywanie…'}</span>
        <button
          type="button"
          onClick={() => goTo(current + 1)}
          disabled={!doc || current >= doc.numPages}
        >
          ↓
        </button>
        <a href={url} target="_blank" rel="noreferrer">
          otwórz
        </a>
      </div>
      <div
        ref={scrollRef}
        className="pdf-scroll"
        style={{ height }}
        tabIndex={0}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
      >
        {doc &&
          Array.from({ length: doc.numPages }, (_, i) => (
            <PdfPage key={i} doc={doc} num={i + 1} ratio={ratio} />
          ))}
      </div>
    </div>
  )
}

function PdfPage({ doc, num, ratio }: { doc: PDFDocumentProxy; num: number; ratio: number }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    let task: RenderTask | null = null

    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry?.isIntersecting) return
        io.disconnect()
        const page = await doc.getPage(num)
        const canvas = canvasRef.current
        if (!canvas) return
        const base = page.getViewport({ scale: 1 })
        const scale = (wrap.clientWidth / base.width) * (window.devicePixelRatio || 1)
        const viewport = page.getViewport({ scale })
        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        task = page.render({ canvas, viewport })
        await task.promise.catch(() => {})
      },
      { rootMargin: '300px' },
    )
    io.observe(wrap)

    return () => {
      io.disconnect()
      task?.cancel()
    }
  }, [doc, num])

  return (
    <div ref={wrapRef} className="pdf-page" data-page={num} style={{ aspectRatio: `1 / ${ratio}` }}>
      <canvas ref={canvasRef} />
    </div>
  )
}
