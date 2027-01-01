import { defineMiddleware } from 'astro:middleware'
import { extractPageStyles, getStyleCache } from '@gild-ui/vue/engine'

/**
 * Puts the styles each page uses in its head, from the HTML its Vue parts rendered, so it is drawn
 * styled before any script runs: on the server for each request, and at build time for each
 * prerendered page. https://docs.astro.build/en/guides/middleware/
 */
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next()
  if (!response.headers.get('content-type')?.includes('text/html')) return response
  const html = await response.text()
  const styles = extractPageStyles(getStyleCache(), html).tag
  return new Response(html.replace('</head>', `${styles}</head>`), response)
})
