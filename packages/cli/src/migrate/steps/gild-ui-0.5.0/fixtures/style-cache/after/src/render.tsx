import { renderToString } from 'react-dom/server'
import { CacheProvider, getStyleCache } from '@gild-ui/react/engine'
import { styleServer } from '@gild-ui/react/server'
import { App } from './App'

export function render(url: string) {
  const html = renderToString(
    <CacheProvider value={getStyleCache()}>
      <App url={url} />
    </CacheProvider>
  )
  // The page's own style elements carry the cache's key.
  const key = getStyleCache().key
  const written = Object.keys(getStyleCache().inserted).length
  return { html, head: styleServer(html), key, written }
}

export const isRegistered = (name: string) => Boolean(getStyleCache().registered[name])
export const hasClass = (name: string) => getStyleCache().registered.has(name)
