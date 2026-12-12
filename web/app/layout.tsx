import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Abbotsford Farm Fresh Eggs',
  description: 'Free-range · Veggie fed · Pre-order now',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
