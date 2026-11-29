import type { Theme } from './types'

// The app's default theme, the one `defineThemes` records: a server component has no provider above
// it, so the styling library reads this theme there. One registry per process, kept in module state.
let current: Theme | undefined
let currentSource: Theme | undefined
const listeners = new Set<(theme: Theme) => void>()

// The build tool of the app replaces this, so a production build drops the check below; a program
// that compiles this source without Node's types still knows the name.
declare const process: { env: { NODE_ENV?: string } }

/** The default theme `defineThemes` recorded, or `undefined` while it was never called. */
export const getDefaultTheme = (): Theme | undefined => current

/**
 * Calls `listener` with the default theme now, when one is recorded, and again each time
 * `defineThemes` records another. Returns the function that stops the listening. A module that
 * imports this one before or after the app's theme module sees the same theme.
 */
export const onDefaultTheme = (listener: (theme: Theme) => void): (() => void) => {
  listeners.add(listener)
  if (current) listener(current)
  return () => {
    listeners.delete(listener)
  }
}

/**
 * Records `theme` (the defined theme made from `source`) as the default theme and tells the
 * listeners; used by `defineThemes`. Another `source` than the one recorded is another default.
 */
export const setDefaultTheme = (source: Theme, theme: Theme): void => {
  if (
    currentSource !== undefined &&
    currentSource !== source &&
    process.env.NODE_ENV !== 'production'
  ) {
    console.warn(
      '[soroush] defineThemes was called again with another default theme; the last one is the base theme of server components.'
    )
  }
  currentSource = source
  current = theme
  for (const listener of listeners) listener(theme)
}
