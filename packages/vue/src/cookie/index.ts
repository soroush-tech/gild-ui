import '../bridge'

// The theme cookies of an app that renders on a server of its own (Vike, Astro, Express, ...):
// `themeCookie()`, the plugin of `configure` of `@gild-ui/vue/engine`, keeps the choice of each theme
// switch in a cookie too, and gives the providers the choices of the page: on the server those of
// `withThemeCookies` (`@gild-ui/vue/server`), in the browser those `themeAttributes` put on `<html>`.
// It loads no server module, so the setup module that the server and the browser share imports it. The
// engine's, re-exported as it is. A Nuxt app takes the one of `@gild-ui/nuxt/cookie`.
export { themeCookie } from '@umber-style/server/cookie'
