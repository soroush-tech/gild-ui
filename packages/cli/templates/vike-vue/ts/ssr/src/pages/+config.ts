import type { Config } from 'vike/types'
import vikeVue from 'vike-vue/config'

// The settings of every page: https://vike.dev/config
export default {
  title: '__TITLE_STRING__',
  // SSR: every page is rendered on the server, on each request, then the app moves between pages
  // in the browser, with no reload. Vike's own server runs the build: npm start.
  server: true,
  extends: [vikeVue],
} satisfies Config
