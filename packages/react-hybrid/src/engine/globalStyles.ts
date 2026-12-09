import type { GlobalStyleObject, StyleTheme } from './styleEngine'

/**
 * The base reset this package owns, for `Global` (`<Global styles={globalStyles} />`): box-sizing, the
 * margins of the page, of text and of tables, and the theme's colors on `body`. Font families, web fonts
 * and anything else of the app are the app's. It is the web's: a phone has no page, and `Global` renders
 * nothing there.
 */
export const globalStyles = (theme: StyleTheme): GlobalStyleObject => ({
  '*, *::before, *::after': { boxSizing: 'border-box' },
  'html, body': { margin: 0, padding: 0 },
  html: {
    lineHeight: 1.15,
    WebkitTextSizeAdjust: '100%',
    tabSize: 4,
    colorScheme: theme.colorScheme,
    fontSynthesis: 'none',
    textRendering: 'optimizeLegibility',
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
  },
  body: { background: theme.background.primary, color: theme.text.initial },
  'p, h1, h2, h3, h4, h5, h6': { margin: 0, fontWeight: 'inherit', marginBlockEnd: '0.5em' },
  textarea: { overflow: 'auto' },
  table: { borderCollapse: 'collapse', borderSpacing: 0 },
  'td, th': { padding: 0 },
})
