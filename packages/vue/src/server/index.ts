import '../bridge'

// Server only: one server render with the `Cookie` header of its request. The providers, `themeAttributes`
// and `themeScript` called inside it read the choices that `themeCookie()` of `@gild-ui/vue/cookie`
// wrote. It needs `node:async_hooks`, so it is an entry of its own, which the published map closes to a
// browser build (the `browser` condition resolves to nothing). The engine's, re-exported as it is.
export { withThemeCookies } from '@umber-style/server/request'
