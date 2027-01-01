// Set up by Gild UI (@gild-ui/cli init). Installs the app's Vue plugins on each Vue app Nuxt creates.
import { defineNuxtPlugin } from 'nuxt/app'
import { installPlugins } from '../theme/plugins'

// Nuxt runs it as it creates each Vue app: on a server, one for each request; in the browser, one.
export default defineNuxtPlugin((nuxtApp) => {
  installPlugins(nuxtApp.vueApp)
})
