import { defineNuxtConfig } from 'nuxt/config'

// The settings of the app: https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: true },
  app: { head: { title: '__TITLE_STRING__', htmlAttrs: { lang: 'en' } } },
  // Gild UI's module puts the styles of each page in its HTML, with the script of the theme.
  modules: ['@gild-ui/nuxt'],
  gild: {
    // The module that configures the engine, which Nuxt runs first, on the server and in the browser.
    setup: '~/theme/setup.ts',
    // The script that puts the theme the visitor chose on <html> before the page is painted.
    themeScript: { names: ['light', 'dark'], defaultTheme: '__SCHEME__' },
  },
})
