import type { Config } from 'vike/types'
import vikeVue from 'vike-vue/config'

// The settings of every page: https://vike.dev/config
export default {
  title: '__TITLE_STRING__',
  // Isomorphic: every page is HTML at build time, then the app moves between pages in the
  // browser, with no reload.
  prerender: true,
  extends: [vikeVue],
} satisfies Config
