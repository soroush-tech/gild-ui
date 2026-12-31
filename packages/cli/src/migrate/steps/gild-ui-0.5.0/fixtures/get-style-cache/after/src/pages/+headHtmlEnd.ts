import { extractPageStyles, getStyleCache } from '@gild-ui/vue/engine'
import type { PageContextServer } from 'vike/types'

/** The styles the page uses, in its head. */
export default function headHtmlEnd(pageContext: PageContextServer): string {
  const html = pageContext.pageHtmlString ?? ''
  return extractPageStyles(getStyleCache(), html, { context: pageContext.ssrContext }).tag
}

/** What a test of the head reads. */
export const caches = { cache: getStyleCache(), rules: () => getStyleCache().registered.size }
