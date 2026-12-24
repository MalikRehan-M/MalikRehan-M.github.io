import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import './globals.css'
import './site.css'
import './motion.css'
import { BOOT } from './parts/settings'

const sans = localFont({
  src: './fonts/archivo.woff2',
  weight: '100 900',
  variable: '--site-sans',
  display: 'swap',
  fallback: ['Arial', 'Helvetica', 'sans-serif'],
})

const mono = localFont({
  src: [
    { path: './fonts/plex-mono-400.woff2', weight: '400' },
    { path: './fonts/plex-mono-500.woff2', weight: '500' },
  ],
  variable: '--site-mono',
  display: 'swap',
  fallback: ['Consolas', 'Menlo', 'monospace'],
})

const title = 'Malikrehan Meeranaik — Senior Software Engineer'
const description =
  'Senior Software Engineer building multi-tenant SaaS with Angular, TypeScript, Node.js and AWS.'

export const metadata: Metadata = {
  metadataBase: new URL('https://malikrehan-m.github.io'),
  title,
  description,
  authors: [{ name: 'Malikrehan Meeranaik' }],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Malikrehan Meeranaik',
    title,
    description,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: title }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og.png'] },
  icons: { icon: '/mm-icon.svg', apple: '/mm-apple.png' },
}

export const viewport: Viewport = {
  colorScheme: 'dark light',
  themeColor: '#0e1416',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  )
}
