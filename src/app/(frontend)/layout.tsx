import React from 'react'
import './styles.css'

export const metadata = {
  description: 'OEL',
  title: 'OEL',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  )
}
