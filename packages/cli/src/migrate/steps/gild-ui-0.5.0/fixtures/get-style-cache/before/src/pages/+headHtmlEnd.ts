import { extractPageStyles, styleCache as cache } from '@gild-ui/vue/engine'
import type { PageContextServer } from 'vike/types'

/** The styles the page uses, in its head. */
export default function headHtmlEnd(pageContext: PageContextServer): string {
  const html = pageContext.pageHtmlString ?? ''
  return extractPageStyles(cache, html, { context: pageContext.ssrContext }).tag
}

/** What a test of the head reads. */
export const caches = { cache, rules: () => cache.registered.size }
