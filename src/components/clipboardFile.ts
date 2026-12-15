type PasteHandler = (file: File) => void

let activeHandler: PasteHandler | null = null
let listening = false

export function imageFileFromClipboard(data: DataTransfer | null): File | null {
  if (!data) return null

  const fromList = Array.from(data.files).find((file) => file.type.startsWith('image/'))
  if (fromList) return fromList

  for (const item of data.items) {
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      const file = item.getAsFile()
      if (file) return namedImage(file)
    }
  }

  return null
}

export async function readClipboardImage(): Promise<File | null> {
  if (!navigator.clipboard?.read) return null
  const items = await navigator.clipboard.read()
  for (const item of items) {
    const type = item.types.find((entry) => entry.startsWith('image/'))
    if (!type) continue
    const blob = await item.getType(type)
    const ext = type.split('/')[1]?.replace('jpeg', 'jpg') || 'png'
    return new File([blob], `wklejone-${Date.now()}.${ext}`, { type })
  }
  return null
}

export function registerPasteTarget(handler: PasteHandler) {
  ensureListener()
  activeHandler = handler
  return () => {
    if (activeHandler === handler) activeHandler = null
  }
}

function ensureListener() {
  if (listening || typeof window === 'undefined') return
  listening = true
  window.addEventListener('paste', (event) => {
    const target = event.target
    if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) {
      return
    }
    const file = imageFileFromClipboard(event.clipboardData)
    if (!file || !activeHandler) return
    event.preventDefault()
    activeHandler(file)
  })
}

function namedImage(file: File): File {
  if (file.name) return file
  const ext = file.type.split('/')[1]?.replace('jpeg', 'jpg') || 'png'
  return new File([file], `wklejone-${Date.now()}.${ext}`, { type: file.type })
}
