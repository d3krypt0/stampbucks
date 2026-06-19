import type { Metadata } from 'next'
import { getCafeFromRequest } from '@/lib/cafe-context'
import './globals.css'

export const metadata: Metadata = {
  title: 'Stampbucks',
  description: 'Digital loyalty cards for cafes',
  manifest: '/manifest.json',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cafe = await getCafeFromRequest()

  const cssVars = cafe
    ? `--color-primary: ${cafe.primary_color}; --color-secondary: ${cafe.secondary_color};`
    : '--color-primary: #2d6a4f; --color-secondary: #52b788;'

  return (
    <html lang="en">
      <head>
        <style>{`:root { ${cssVars} }`}</style>
      </head>
      <body>
        {children}
      </body>
    </html>
  )
}
