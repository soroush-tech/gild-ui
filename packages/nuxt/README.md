# @gild-ui/nuxt

[![npm version](https://img.shields.io/npm/v/@gild-ui/nuxt.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/nuxt)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=nuxt)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=nuxt)
[![license](https://img.shields.io/npm/l/@gild-ui/nuxt.svg?cacheSeconds=86400)](./LICENSE)

The Nuxt module of Gild UI. Each page is styled in its first HTML: the module puts the CSS of the page in its
head, writes the theme script that shows the stored theme before the first paint, and reads the theme
cookies, so the server renders the theme the visitor chose. You write the file that calls `configure` and put
a `ThemeProvider` in `app.vue`; the module does the rest.

```sh
npm i @gild-ui/nuxt @gild-ui/vue @gild-ui/core
```

It is a package of its own because it needs Nuxt, which an app of another framework must not install. Its
peers are `@gild-ui/vue`, `nuxt` (4.7 or later), `vue` and `vite` 8, an optional one: Nuxt brings its own. It
is released with the rest of Gild UI, at the version of `@gild-ui/vue`, and an app installs the two at the
same version. It is UmberStyle's Nuxt module, `@umber-style/nuxt`, which it installs and sets up from its own
options, so an app never imports the engine.

## Set-up

**1.** Add the module to `nuxt.config.ts`, with its options under the key `gild`:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@gild-ui/nuxt'],
  gild: {
    setup: '~/gild.ts',
    themeScript: { names: ['light', 'dark'], defaultTheme: 'light' },
  },
})
```

**2.** Write the set-up file, `app/gild.ts`, the file the option `setup` names. It calls `configure` when it
is imported, and the module imports it before any component renders, on the server and in the browser:

```ts
// app/gild.ts
import { configure } from '@gild-ui/vue/engine'
import { themeCookie } from '@gild-ui/nuxt/cookie'
import { themes } from './themes'

configure({ serverTheme: themes.light, plugins: [themeCookie()] })
```

**3.** Put a `ThemeProvider` around the pages in `app/app.vue`, with the themes whose names `themeScript`
lists. It takes nothing for the theme cookies: the module gives it the choice of the request.

```vue
<!-- app/app.vue -->
<script setup lang="ts">
import { ThemeProvider } from '@gild-ui/vue/ThemeProvider'
import { themes } from './themes'
</script>

<template>
  <ThemeProvider :themes="themes" default-theme="light">
    <NuxtPage />
  </ThemeProvider>
</template>
```

`themes` are the themes of the app (`defineThemes` of `@gild-ui/core/theme`, as in the
[Vue package](../vue/README.md)). The names of `themeScript.names` are theirs, and its
`defaultTheme` is the `default-theme` of the provider. A switch is `useSwitchTheme` of
`@gild-ui/vue/useSwitchTheme`, as in any Vue app.

## The options

| Option        | What it is                                                                                                                                                                 |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `setup`       | The file of the app that calls `configure`, such as `~/gild.ts`. It has to be given: the build stops, naming the option, when it is missing or names no file               |
| `themeScript` | `{ names, defaultTheme }`: the module writes the theme script and the attribute of `<html>` into each page, with the choice of the theme cookies. Default `false`, neither |
| `compile`     | `true`, or `{ packages }`: the static styles of the app's own styled components go to CSS files at build time (below). Default `false`                                     |

`nuxt prepare` (run by `nuxt dev`, `nuxt build` and the `postinstall` of a new Nuxt app) types the key
`gild` of `nuxt.config.ts`.

## What the module does

- It imports the set-up file before any component, on the server and in the browser.
- It puts the CSS of each page in a `<style data-style="gild">` element in its head, after the CSS files of
  the build, so that a class made from props wins over a base in a file. A server island has its styles too,
  and so has what a `Teleport` rendered.
- With `themeScript`, it writes the script that puts the stored theme name on `<html>` before the first paint,
  first in the head, and the attribute of `<html>` for the choice of the request.
- With `themeCookie()` in the set-up file, it reads the theme cookies of the request and gives the choice
  to every provider, so a request that has one gets the page in that theme, and the browser hydrates with
  what the server rendered with. `themeCookie()` is the plugin of `configure` that keeps each choice of a
  switch in a cookie too; an app that keeps no theme cookie leaves it out, and the theme script alone shows
  the stored choice. A page the build prerenders has no cookies.
- It turns streaming off (`experimental.ssrStreaming`, and the `streaming` of a route rule), and says so in
  the build log: Nuxt sends the head of a streamed page before the app renders, so such a page would have no
  styles in its first HTML.

## CSS files from the build

With `compile: true`, `nuxt build` writes the static base class of each exported styled component of the app
to a CSS file that the page links. It needs `compiled()` of `@gild-ui/vite-vue/runtime` in the plugins of
`configure`:

```sh
npm i @gild-ui/vite-vue
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@gild-ui/nuxt'],
  gild: { setup: '~/gild.ts', compile: true },
})
```

```ts
// app/gild.ts
import { configure } from '@gild-ui/vue/engine'
import { themeCookie } from '@gild-ui/nuxt/cookie'
import { compiled } from '@gild-ui/vite-vue/runtime'
import { themes } from './themes'

configure({ serverTheme: themes.light, plugins: [themeCookie(), compiled()] })
```

The module names Gild UI's packages to the compiler, so it finds `configure` and `compiled` through them.
When they come through another installed package of yours, name it: `compile: { packages: ['@acme/ui'] }`.
`compile` also turns `features.inlineStyles` off, and says so: the build fails with it on. A `styled()` made
inside `<script setup>` is not exported, so it is styled at run time, as Gild UI's own components are. The
class names and the rules are the same as without the compiler; `nuxt dev` is not changed.

## A content security policy with nonces

Nuxt has no nonce of its own. Put one on `event.context.nonce` in a server middleware, and send it in the
policy; the module gives it to the style elements and to the theme script:

```ts
// server/middleware/nonce.ts
import { randomBytes } from 'node:crypto'

export default defineEventHandler((event) => {
  const nonce = randomBytes(16).toString('base64')
  event.context.nonce = nonce
  setResponseHeader(event, 'content-security-policy', `style-src 'self' 'nonce-${nonce}'`)
})
```

A policy on scripts needs the nonce on the scripts of Nuxt too, which the module does not add.

## Limits

- Run on Nuxt 4.7 with its Vite builder, a production build and its Node server, in Chromium and WebKit.
  Not run: `nuxt generate`, Nuxt layers, and hosting presets other than the Node server.
- A page the build prerenders has no request: it has the default theme, and the stored choice of a visitor
  applies in the browser, by the theme script.
- `ssr: false` is not covered: the module writes nothing into a page that no server renders.
- The webpack builder is not covered; `compile` is made for the Vite builder alone.

## Exports

| Entry      | Name                        | What it is                                                                                       |
| ---------- | --------------------------- | ------------------------------------------------------------------------------------------------ |
| `.`        | the module (default export) | The Nuxt module: `modules: ['@gild-ui/nuxt']`                                                    |
| `.`        | `ModuleOptions`             | The type of its options, the key `gild`                                                          |
| `.`        | `ThemeScriptOptions`        | The type of `themeScript`: `names`, `defaultTheme`                                               |
| `./cookie` | `themeCookie()`             | The plugin of `configure({ plugins })` that keeps each theme choice in a cookie the server reads |

`themeCookie` is UmberStyle's, re-exported from `@umber-style/server/cookie`. The app reads no theme choice
itself: the engine's module gives it to the providers, the theme script and the attribute of `<html>`.

## Release notes

What changed in each version is in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/nuxt/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/nuxt/release-notes/`.

## License

[MIT](./LICENSE)
