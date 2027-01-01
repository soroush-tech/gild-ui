<!-- Set up by Gild UI (@gild-ui/cli init). The app's pages render inside Providers. -->
<script setup lang="ts">
import { Global, ThemeProvider, type StyleTheme } from '@gild-ui/vue'
import themes from './themes'

// The page's base styles, from the theme it shows: the font, the colors and the scheme of the page,
// which the components inherit. A Global of the app's own after this one wins.
const page = (theme: StyleTheme) => ({
  '*, *::before, *::after': { boxSizing: 'border-box' },
  'html, body': { margin: 0, padding: 0 },
  html: { colorScheme: theme.colorScheme, fontFamily: theme.fonts.body },
  body: { background: theme.background.primary, color: theme.text.initial },
})
</script>

<!--
  Gives every component its theme, and draws the page's base styles. Every theme is on the page:
  useSwitchTheme() chooses one, and the browser keeps the choice; until then the page shows
  default-theme.
-->
<template>
  <ThemeProvider :themes="themes" default-theme="light">
    <Global :styles="page" />
    <slot />
  </ThemeProvider>
</template>
