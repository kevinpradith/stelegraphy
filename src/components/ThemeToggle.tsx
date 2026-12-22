'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { BAR_COLOR, THEME_KEY, type Theme } from '@/lib/theme'

/** The theme stands on <html>, where the script in layout.tsx puts it. */
const current = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

/**
 * macOS-style appearance control: toggles light / dark while staying monochrome.
 */
export default function ThemeToggle() {
  const theme = useSyncExternalStore<Theme>(subscribe, current, () => 'light')
  const other = theme === 'dark' ? 'light' : 'dark'
  const label = `Switch to ${other} mode`

  // The page names a colour for each theme of the system. A theme that was
  // chosen here has to stand in both.
  useEffect(() => {
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.setAttribute('content', BAR_COLOR[theme])
    }
  }, [theme])

  const handleToggle = () => {
    document.documentElement.dataset.theme = other
    try {
      localStorage.setItem(THEME_KEY, other)
    } catch {
      // Without storage the choice lasts until the page is closed.
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={handleToggle}
      aria-label={label}
      title={label}
    >
      {/* Visibility follows html[data-theme] in CSS for no flash before hydrate */}
      <span className="theme-toggle-icon theme-toggle-sun" aria-hidden>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="theme-toggle-icon theme-toggle-moon" aria-hidden>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M21 14.5A8.5 8.5 0 0 1 9.5 3a8.5 8.5 0 1 0 11.5 11.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </button>
  )
}
