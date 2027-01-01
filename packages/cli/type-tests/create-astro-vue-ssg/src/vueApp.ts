import type { App } from 'vue'
import { installPlugins } from './theme/plugins'

// @astrojs/vue runs this on each Vue app it creates - one for each Vue part of a page - so each
// gets the app's plugins: https://docs.astro.build/en/guides/integrations-guide/vue/#appentrypoint
export default function installAppPlugins(app: App) {
  installPlugins(app)
}
