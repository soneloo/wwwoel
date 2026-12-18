'use client'

import { Button, toast, UploadField, useField, useFieldPath } from '@payloadcms/ui'
import type { UploadFieldClientComponent } from 'payload'
import { useRef, useState } from 'react'

import { readClipboardImage, registerPasteTarget } from './clipboardFile'

export const PasteMediaField: UploadFieldClientComponent = (props) => {
  const path = useFieldPath()
  const { setValue } = useField<number | string | null>({ path })
  const setValueRef = useRef(setValue)
  setValueRef.current = setValue
  const [busy, setBusy] = useState(false)
  const release = useRef<(() => void) | null>(null)

  const upload = async (file: File) => {
    if (busy) return
    setBusy(true)
    try {
      const body = new FormData()
      body.append('file', file)
      body.append('_payload', JSON.stringify({ alt: file.name }))
      const res = await fetch('/api/media', { method: 'POST', body, credentials: 'include' })
      if (!res.ok) throw new Error(await res.text())
      const json = (await res.json()) as { doc?: { id?: number | string } }
      if (json.doc?.id == null) throw new Error('brak id')
      setValueRef.current(json.doc.id)
      toast.success('Wklejono obraz')
    } catch {
      toast.error('Nie udało się wkleić obrazu')
    } finally {
      setBusy(false)
    }
  }

  const arm = () => {
    release.current?.()
    release.current = registerPasteTarget((file) => {
      void upload(file)
    })
  }

  const disarm = () => {
    release.current?.()
    release.current = null
  }

  return (
    <div className="paste-media" onMouseEnter={arm} onMouseLeave={disarm} onFocus={arm} onBlur={disarm}>
      <UploadField {...props} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
        <Button
          buttonStyle="pill"
          margin={false}
          size="small"
          type="button"
          disabled={busy}
          onClick={() => {
            void (async () => {
              try {
                const file = await readClipboardImage()
                if (!file) {
                  toast.error('W schowku nie ma obrazu')
                  return
                }
                await upload(file)
              } catch {
                toast.error('Przeglądarka nie pozwoliła odczytać schowka. Najedź na pole i wklej ⌘V.')
              }
            })()
          }}
        >
          {busy ? 'Wklejanie…' : 'Wklej ze schowka'}
        </Button>
        <span style={{ fontSize: 12, opacity: 0.65 }}>albo najedź na pole i wklej ⌘V / Ctrl+V</span>
      </div>
    </div>
  )
}
