import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Ai Agent App',
  description: 'Agent Ai pour la detection de conformité des regles de publication',
  
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
