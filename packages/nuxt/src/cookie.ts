// The theme cookies of a Nuxt app: `themeCookie()`, the plugin of `configure` of `@gild-ui/vue/engine` that
// keeps the choice of each theme switch in a cookie too, so the server renders the chosen theme. The module
// reads those cookies and gives the choice to the providers, so the app passes them nothing. It is the
// engine's, re-exported as it is: an app takes it from here and never from the engine's packages.
export { themeCookie } from '@umber-style/server/cookie'
