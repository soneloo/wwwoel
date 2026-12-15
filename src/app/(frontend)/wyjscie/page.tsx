import Link from 'next/link'

import { LeaveConfirm } from '@/components/LeaveConfirm'
import { safeExternalUrl } from '@/lib/pages'

export const dynamic = 'force-dynamic'

export default async function LeavePage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string }>
}) {
  const { url } = await searchParams
  const safe = safeExternalUrl(url)

  return (
    <div className="page leave">
      <Link href="/" className="back">
        ← zostań na stronie
      </Link>
      {safe ? (
        <>
          <h2 className="page-title">przekierowanie</h2>
          <p>Nastąpi przekierowanie na adres</p>
          <p className="leave-url">{safe}</p>
          <LeaveConfirm url={safe} />
        </>
      ) : (
        <p>Nieprawidłowy adres przekierowania.</p>
      )}
    </div>
  )
}
