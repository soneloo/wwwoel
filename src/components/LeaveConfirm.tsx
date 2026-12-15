'use client'

export function LeaveConfirm({ url }: { url: string }) {
  return (
    <button type="button" className="win-btn" onClick={() => (window.location.href = url)}>
      Przejdź
    </button>
  )
}
