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
// Next.js gives the title, the description and the picture to Open Graph and Twitter too.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Stèlegraphy: turn text into runes and back',
  description:
    'Turn a message into runes and back with a key, entirely in your browser. A toy cipher: it makes text look secret, not be secret.',
  keywords: ['stelegraphy', 'runes', 'cipher', 'xor', 'vigenère', 'encoder', 'decoder'],
  authors: [{ name: 'Kevin Praditiansyah', url: 'https://kevinpradith.cv' }],
  creator: 'Kevin Praditiansyah',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'Stèlegraphy',
    images: [
      {
        url: '/opengraph/stelegraphy.webp',
        width: 1920,
        height: 960,
        alt: 'Stèlegraphy',
        type: 'image/webp',
      },
    ],
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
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
