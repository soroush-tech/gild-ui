import type { PageContext } from 'vike/types'
import { installPlugins } from '../theme/plugins'

// vike-vue runs this as it creates each Vue app - on the server, one for each page; in the
// browser, one - so each gets the app's plugins: https://vike.dev/onCreateApp
export function onCreateApp(pageContext: PageContext) {
  if (pageContext.app) installPlugins(pageContext.app)
}
