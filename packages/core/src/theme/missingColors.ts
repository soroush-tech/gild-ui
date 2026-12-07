// The build tool of the app replaces this, so a production build drops the check; a program that
// compiles this source without Node's types still knows the name.
declare const process: { env: { NODE_ENV?: string } }

const PALETTE_COLORS = ['default', 'primary', 'secondary', 'success', 'error', 'info', 'warning']
const PALETTE_FIELDS = ['main', 'light', 'dark', 'contrastText']

/**
 * The palette colours, and the fields of one, that `theme` lacks: `palette.primary`,
 * `palette.secondary.dark`. Components write each colour as a CSS variable, so a missing one is a
 * declaration the browser drops - no fill, no hover, no error - where TypeScript did not see the theme
 * (plain JavaScript, a cast, a theme read from JSON).
 */
export const findMissingColors = (theme: { readonly palette?: unknown }): string[] => {
  const palette = (theme.palette ?? {}) as Record<string, Record<string, unknown> | undefined>
  return PALETTE_COLORS.flatMap((color) => {
    const entry = palette[color]
    if (!entry) return [`palette.${color}`]
    return PALETTE_FIELDS.filter((field) => typeof entry[field] !== 'string').map(
      (field) => `palette.${color}.${field}`
    )
  })
}

const checked = new WeakSet<object>()

/**
 * Development only: warns once for each theme object that lacks a palette colour or a field of one.
 * A production build drops it.
 */
export const warnAboutMissingColors = (theme: {
  readonly name?: string
  readonly palette?: unknown
}) => {
  if (process.env.NODE_ENV === 'production' || checked.has(theme)) return
  checked.add(theme)
  const missing = findMissingColors(theme)
  if (missing.length === 0) return
  console.warn(
    `[gild-ui] The theme ${JSON.stringify(theme.name ?? '')} has no ${missing.join(', ')}: components that use ${missing.length === 1 ? 'it' : 'them'} show no colour there. Set every palette colour, with main, light, dark and contrastText, or build the theme on lightTheme or darkTheme.`
  )
}
