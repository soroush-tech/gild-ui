import { renderToString } from 'react-dom/server'
import { styleServer } from '@gild-ui/react/server'
// @if !ssg
import { ThemeScript } from '@gild-ui/react/ThemeScript'
// @endif
import { dangerouslySkipEscape, escapeInject } from 'vike/server'
import type { OnRenderHtmlSync } from 'vike/types'
import { PageShell } from './PageShell'
// @if !ssg

// The script that puts the theme the visitor chose on <html> before the page is painted: the HTML
// holds every theme, and the switch in the header stores the choice.
const script = renderToString(<ThemeScript names={['light', 'dark']} defaultTheme="__SCHEME__" />)
// @endif

/**
 * Renders the page to HTML - at build time, as the app is prerendered - with the styles it uses
 * in the head, so it is drawn styled before any script runs.
 */
export const onRenderHtml: OnRenderHtmlSync = (pageContext) => {
  const { extractCriticalToChunks, constructStyleTagsFromChunks } = styleServer
  const html = renderToString(<PageShell pageContext={pageContext} />)
  const styles = constructStyleTagsFromChunks(extractCriticalToChunks(html))
  return escapeInject`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>__TITLE__</title>
    <!-- @if !ssg -->
    ${dangerouslySkipEscape(script)}
    <!-- @endif -->
    ${dangerouslySkipEscape(styles)}
  </head>
  <body>
    <div id="root">${dangerouslySkipEscape(html)}</div>
  </body>
</html>`
}
