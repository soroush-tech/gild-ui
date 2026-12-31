import { themeScript } from '@gild-ui/vue/ThemeScript'
import { extractPageStyles, getStyleCache } from '@gild-ui/vue/engine'
import type { PageContextServer } from 'vike/types'

// The script that puts the theme the visitor chose on <html> before the page is painted: the HTML
// holds every theme, and the switch in the header stores the choice.
const script = `<script>${themeScript({ names: ['light', 'dark'], defaultTheme: '__SCHEME__' })}</script>`

/**
 * The end of the page's head, once vike-vue has rendered the page to HTML: the theme script, and
 * the styles the page uses, so it is drawn styled before any script runs. The page's render
 * context says which root theme it declared. https://vike.dev/headHtmlEnd
 */
export default function headHtmlEnd(pageContext: PageContextServer): string {
  const html = pageContext.pageHtmlString ?? ''
  return script + extractPageStyles(getStyleCache(), html, { context: pageContext.ssrContext }).tag
}
