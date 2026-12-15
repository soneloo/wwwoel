import { safeExternalUrl } from '@/lib/pages'

type Props = {
  label: string
  downloadUrl?: string | null
  downloadName?: string | null
  href?: string | null
  external?: boolean
}

export function BubbleButton({ label, downloadUrl, downloadName, href, external }: Props) {
  if (downloadUrl) {
    return (
      <a className="win-btn" href={downloadUrl} download={downloadName || true}>
        {label}
      </a>
    )
  }

  if (!href) return null

  if (external) {
    const safe = safeExternalUrl(href)
    if (!safe) return null
    return (
      <a
        className="win-btn"
        href={`/wyjscie?url=${encodeURIComponent(safe)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        {label}
      </a>
    )
  }

  return (
    <a className="win-btn" href={href}>
      {label}
    </a>
  )
}
