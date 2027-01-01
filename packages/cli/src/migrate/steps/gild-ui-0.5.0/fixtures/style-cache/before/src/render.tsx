import { renderToString } from 'react-dom/server'
import { CacheProvider, styleCache } from '@gild-ui/react/engine'
import { styleServer } from '@gild-ui/react/server'
import { App } from './App'

export function render(url: string) {
  const html = renderToString(
    <CacheProvider value={styleCache}>
      <App url={url} />
    </CacheProvider>
  )
  // The page's own style elements carry the cache's key.
  const key = styleCache.key
  const written = Object.keys(styleCache.inserted).length
  return { html, head: styleServer(html), key, written }
}

export const isRegistered = (name: string) => Boolean(styleCache.registered[name])
export const hasClass = (name: string) => styleCache.registered.has(name)
