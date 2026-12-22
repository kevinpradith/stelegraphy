export type Theme = 'light' | 'dark'

/** Where a chosen theme is kept: ThemeToggle writes it, the script in layout.tsx reads it. */
export const THEME_KEY = 'stele-theme'

/** What a browser paints its own bar with. */
export const BAR_COLOR: Record<Theme, string> = { light: '#F6F6F4', dark: '#1C1C1E' }
