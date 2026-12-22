import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { BAR_COLOR, THEME_KEY } from '@/lib/theme'
import './globals.css'

/**
 * Decides the theme before the first paint, so the page does not flash the wrong
 * one, and again whenever the system changes its own.
 */
const themeScript = `{
  const system = matchMedia('(prefers-color-scheme: dark)')
  const apply = () => {
    let theme
    try { theme = localStorage.getItem('${THEME_KEY}') } catch {}
    if (theme !== 'light' && theme !== 'dark') theme = system.matches ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
  }
  apply()
  system.addEventListener('change', apply)
}`

// ─── Fonts (self-hosted by Next.js, no external requests at runtime) ──
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

// ─── Site URL & Base ─────────────────────────────────────────
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ? process.env.NEXT_PUBLIC_SITE_URL
  : process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'https://stelegraphy.kevinpradith.my.id'

// ─── SEO Metadata ────────────────────────────────────────────
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Stèlegraphy — Visual Cipher & Cryptography Tool',
    template: '%s | Stèlegraphy',
  },
  description:
    'A minimal, macOS-inspired cryptography tool designed specifically for the visual Stèlegraphy cipher. Encode and decode ancient rune-like glyphs entirely in your browser.',
  keywords: [
    'cryptography',
    'cipher',
    'encoder',
    'decoder',
    'stelegraphy',
    'ancient runes cipher',
    'visual cipher',
    'steganography',
  ],
  authors: [{ name: 'Kevin Praditiansyah', url: 'https://kevinpradith.cv' }],
  creator: 'Kevin Praditiansyah',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    title: 'Stèlegraphy — Visual Cipher & Cryptography Tool',
    description:
      'A minimal, macOS-inspired cryptography tool designed specifically for the visual Stèlegraphy cipher. Encode and decode ancient rune-like glyphs entirely in your browser.',
    siteName: 'Stèlegraphy',
    images: [
      {
        url: '/opengraph/stelegraphy.webp',
        width: 1200,
        height: 630,
        alt: 'Stèlegraphy Preview',
        type: 'image/webp',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Stèlegraphy — Visual Cipher & Cryptography Tool',
    description:
      'A minimal, macOS-inspired cryptography tool designed specifically for the visual Stèlegraphy cipher. Encode and decode ancient rune-like glyphs entirely in your browser.',
    images: ['/opengraph/stelegraphy.webp'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: BAR_COLOR.dark },
    { media: '(prefers-color-scheme: light)', color: BAR_COLOR.light },
  ],
  width: 'device-width',
  initialScale: 1,
}

// ─── Root Layout ─────────────────────────────────────────────
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  )
}
