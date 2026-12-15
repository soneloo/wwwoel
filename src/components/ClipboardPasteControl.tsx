'use client'

import { Button, toast, useUploadControls } from '@payloadcms/ui'
import { useEffect, useRef, useState } from 'react'

import { readClipboardImage, registerPasteTarget } from './clipboardFile'

export function ClipboardPasteControl() {
  const { setUploadControlFile } = useUploadControls()
  const setFile = useRef(setUploadControlFile)
  setFile.current = setUploadControlFile
  const [busy, setBusy] = useState(false)
  const release = useRef<(() => void) | null>(null)

  const apply = (file: File) => {
    setFile.current(file)
    toast.success('Wklejono obraz')
  }

  const root = useRef<HTMLSpanElement>(null)

  const arm = () => {
    release.current?.()
    release.current = registerPasteTarget(apply)
  }

  const disarm = () => {
    release.current?.()
    release.current = null
  }

  useEffect(() => {
    const zone = root.current?.closest('.upload')
    if (!zone) return
    zone.addEventListener('mouseenter', arm)
    zone.addEventListener('mouseleave', disarm)
    return () => {
      zone.removeEventListener('mouseenter', arm)
      zone.removeEventListener('mouseleave', disarm)
      disarm()
    }
  }, [])

  return (
    <span ref={root} onFocus={arm} onBlur={disarm}>
      <Button
        buttonStyle="pill"
        size="small"
        type="button"
        disabled={busy}
        onClick={() => {
          void (async () => {
            setBusy(true)
            try {
              const file = await readClipboardImage()
              if (!file) {
                toast.error('W schowku nie ma obrazu')
                return
              }
              apply(file)
            } catch {
              toast.error('Przeglądarka nie pozwoliła odczytać schowka. Najedź na pole i wklej ⌘V.')
            } finally {
              setBusy(false)
            }
          })()
        }}
      >
        Wklej ze schowka
      </Button>
    </span>
  )
}
