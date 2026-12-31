import * as engine from '@gild-ui/react/engine'
import { getStyleCache } from '@gild-ui/vue/engine'

/** The CSS of a render of both, each from its own cache. */
export function stylesOf(read: (styleCache: engine.ConfigureOptions['cache']) => string) {
  return read(engine.styleCache) + getStyleCache().extract().css
}
