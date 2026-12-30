// Set up by Gild UI (@gild-ui/cli init). The Vue plugins of the app.
import type { App } from 'vue'

/**
 * Installs the app's Vue plugins on each app it creates: on a server, one for each page, and one in
 * the browser. A library's goes here, app.use(plugin), one a line: npx @gild-ui/cli add writes it.
 */
export function installPlugins(app: App): App {
  return app
}
