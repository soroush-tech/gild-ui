[![npm version](https://img.shields.io/npm/v/@gild-ui/vue.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/vue)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=vue)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=vue)
[![license](https://img.shields.io/npm/l/@gild-ui/vue.svg?cacheSeconds=86400)](./LICENSE)

## Gild UI for **Vue**

The components of [`@gild-ui/react`](../react) with the same names, props, slots and themes, as Vue 3
components. The markup and the classes are the web package's for the same props.

```sh
npm install @gild-ui/vue @gild-ui/core
```

It needs `vue` `^3.5.0`. `npx @gild-ui/cli migrate` moves an app to the latest version of the family
([command line](https://gild-ui.soroush.design/cli/)).

```ts
// src/theme/themes.ts - the same file as for @gild-ui/react
import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'

export const themes = defineThemes({
  light: createTheme(lightTheme, {}),
  dark: createTheme(darkTheme, {}),
})

// Needed once your themes add keys (a `brand` color, a size, component looks in `components`);
// a theme that only changes values needs none. `init` and `create` write it for you.
declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}
```

The registration is the one of `@gild-ui/react`, on `@gild-ui/core/theme`:
[when the themes need a registration](../react/docs/theming.md#when-the-themes-need-a-registration).
A length in a theme is written with `px()` or `rem()` of `@gild-ui/core/theme` (`radii: { md: px(10) }`),
and the root exports the same helpers for a style: see
[Lengths](../react/docs/theming.md#lengths-px-and-rem).

```ts
// src/theme/setup.ts - called first, before anything renders
import { configure } from '@gild-ui/vue/engine'
import { themes } from './themes'

export function setup(): void {
  configure({ serverTheme: themes.light })
}
```

```vue
<!-- src/App.vue -->
<script setup lang="ts">
import { ref } from 'vue'
import { ThemeProvider } from '@gild-ui/vue/ThemeProvider'
import { Button } from '@gild-ui/vue/Button'
import { Flex } from '@gild-ui/vue/Flex'
import { TextInput } from '@gild-ui/vue/TextInput'
import { Typography } from '@gild-ui/vue/Typography'
import { themes } from './theme/themes'

const name = ref('')
</script>

<template>
  <ThemeProvider :themes="themes" default-theme="system">
    <Flex :p="3" :gap="2">
      <Typography variant="h1">Hello {{ name }}</Typography>
      <TextInput v-model="name" placeholder="Name" />
      <Button @click="console.log('clicked')">Go</Button>
    </Flex>
  </ThemeProvider>
</template>
```

## Several themes and a switch

`ThemeProvider` takes one theme (`:theme`), or every theme of the app (`:themes`, with `default-theme`), of
which the page shows the one the visitor chose: `useSwitchTheme()`, called in `setup`, returns
`[name, setTheme]` (`name` a ref, `undefined` on a server and until mount), and `setTheme('dark')` stores the
choice and switches the page through CSS, with no styled component rendered again. Given `themes`, the
provider reads them once, when it is set up, but follows `theme`, the name to show, as it changes: under a
`theme`, `name` is that name after mount, and with `theme` removed the page shows the stored choice. In a
server-rendered page, `ThemeScript` in the head puts the stored choice on `<html>` before the first paint:

```vue
<!-- the head of the page, rendered on the server -->
<ThemeScript :names="['light', 'dark']" default-theme="system" :nonce="nonce" />
```

```vue
<script setup lang="ts">
import { useSwitchTheme } from '@gild-ui/vue/useSwitchTheme'

const [name, setTheme] = useSwitchTheme()
</script>

<template>
  <Switch :checked="name === 'dark'" @change="setTheme(name === 'dark' ? 'light' : 'dark')" />
</template>
```

`when(name)` and `whenScheme(scheme)` (from the root) are style keys for the theme or the colour scheme the
switch shows. The props, and what is right at the first paint, are those of the web's:
[Several themes and a switch](../react/docs/theming.md#several-themes-and-a-switch).

## What is in it

`ThemeProvider`, `useTheme`, `useSwitchTheme`, `ThemeScript`, `useDefaultProps`, `styled`, `configure` (`@gild-ui/vue/engine`), motion (`@gild-ui/vue/motion`), the compiler (`@gild-ui/vue/vite`, `@gild-ui/vue/compiled`), and
every component of `@gild-ui/react`, with the same names, each an entry point of its own
(`@gild-ui/vue/Button`, `@gild-ui/vue/Table`; the `exports` of `package.json` list them). Each
component's README says how its props map to Vue; [`vue.md`](./vue.md) has the rules.

## How it maps the web's props

- **`children` and the props that are nodes** are slots: the default slot, `#startIcon`, `#endIcon`,
  `#loadingIndicator`.
- **`onClick` and the other handlers** are listeners (`@click`). `TextInput` has `v-model` (and `change`, on
  every edit); `Modal` has `v-model:isOpen` and `close`, `(event, reason)`.
- **`className`** is `class`. `slotProps.<slot>.className` is unchanged.
- **The style props** (`m`, `p`, `bg`, `flexDirection`, ...) are attributes in camelCase. Components' own props
  also take kebab-case (`full-width`) and a bare boolean (`<Button loading>`).
- **`style`** takes entries of `StyleSheet.create`, as on the web; there is no inline style.
- **`apply(...entries)`** (from the root) puts entries on a plain element and returns `{ class }`, not
  `{ className }`: `<img v-bind="apply(styles.hero)" />`. `at(key, style)` writes a key made at run time,
  as on the web ([the rules](./vue.md#the-theme-and-the-engine)).
- **`useTheme()`** is a computed ref: `const theme = useTheme()`, then `theme.value`.

## Right to left

Opt in once, in `setup()`: `configure({ serverTheme: themes.light, plugins: [rtl()] })`, with `rtl` from `@gild-ui/vue/engine`. Every class then holds both directions and the browser picks by the `dir` attribute of `<html>`; `Direction` (`@gild-ui/vue/Direction`) keeps an area in its own direction, `dir({ ltr, rtl })` gives a property a value for each, and `keep(value)` one that is never flipped. The rules are those of the web's, in [the engine docs](../react/docs/engine.md#right-to-left).

The input memo is opt-in: `configure({ serverTheme, hasInputMemo: true })` has a styled component keep the class its style functions gave for the props they read and the theme, and skip them for the same props. Gild UI's own style functions depend on their props and the theme alone; a component of the app's whose functions read anything else turns it off for itself, `styled(tag, { inputMemo: false })` ([docs](../react/docs/engine.md#configure)).

The style memo is on: `styleCache` remembers the class of a style by its contents and skips compiling the same contents again, which changes no class or rule. `configure({ serverTheme, hasStyleMemo: false })` turns it off, on `styleCache` or on the `cache` given ([docs](../react/docs/engine.md#configure)).

## Motion

`@gild-ui/vue/motion` is how an app animates: `keyframes` with `animation()` for a loop or an entrance, `transition()` for a change, the easings and `spring()`, which return plain style objects, and composables for a value that moves every frame (`useMotionValue`, `useSpringValue`, `useInView`, ...). A value from props that the style eases is one CSS variable from `useStyleValue` of the root. Animate `transform` and `opacity` only ([its page](./src/motion/README.md)).

## Server rendering

```ts
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { extractPageStyles, styleCache } from '@gild-ui/vue/engine'

// One context for each page: the same object goes to the render and to extractPageStyles.
const context = {}
const html = await renderToString(createSSRApp(App), context)
const style = extractPageStyles(styleCache, html, { context }).tag // a <style> for the head
```

Give `extractPageStyles` the `context` the page was rendered with: its CSS then holds the root theme that
render declared, so pages rendered one after another on one server each get their own. Without it a page
gets the root theme declared last, which can be the previous page's.

## Compile styles at build time

`vite build` can write the static CSS of the app's styled components to CSS files, so that the browser does not work those rules out when the page starts: `gild()` of `@gild-ui/vue/vite` in `vite.config.ts`, after the plugin of Vue, and `compiled()` of `@gild-ui/vue/compiled` in the plugins of `configure`. The class names and the rules are the same; `vite dev` is not changed. It is the engine's compiler for Vue with what a Gild UI app needs around it, and works as the web's: [Compile styles at build time](../react/docs/vite.md).

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { gild } from '@gild-ui/vue/vite'

export default defineConfig({ plugins: [vue(), gild()] })
```

```ts
// src/theme/setup.ts
import { configure } from '@gild-ui/vue/engine'
import { compiled } from '@gild-ui/vue/compiled'
import { themes } from './themes'

export function setup(): void {
  configure({ serverTheme: themes.light, plugins: [compiled()] })
}

// The build finds this module by its compiled(), and runs it: importing it configures the engine.
setup()
```

- **The app's own components are compiled**: a `const` exported by a `.ts` file, made by `styled` of `@gild-ui/vue`. One made in `<script setup>` is made again for each instance, and stays at run time, as Gild UI's own components do, from `node_modules`.
- **Give `configure` no `cache`**: with `compiled()` the engine makes the cache, with the key and options of `styleCache`, and a cache of your own stops the build.
- **A page rendered on a server** keeps `extractPageStyles(styleCache, html, { context })`: with `compiled()`, `configure` makes `styleCache` the cache the engine made. Read it where it is used, after `setup()` has run. Put the style element after the links of the CSS files.
- **Alpha.** On UmberStyle 0.25.0-alpha.0 and alpha.1 and alpha.1 an app that installs Gild UI from npm stops in `vite build` (`no module ... uses compiled()`: the build does not look for it in `node_modules`), and animations that start with `on('enter')` do not play in Safari and Firefox (UmberStyle #383; no component of Gild UI uses it). The [limits](../react/docs/vite.md#limits) are the web's.

## Storybook

`pnpm --filter @gild-ui/vue storybook` serves the stories of every component, the twins of `@gild-ui/react`'s,
with the same toolbar (the theme, the direction and the `rtl()` plugin); [`vue.md`](./vue.md#storybook) says how
it is set up.

## Run the example

`apps/vue-example` is a Vite app with one page that uses all six components and the switch between two
themes. From the repository root:

```sh
pnpm --filter @gild-ui/vue build
pnpm --filter @soroush.design/vue-example dev
```

## Release notes

What changed in each version is on [the releases page](https://gild-ui.soroush.design/vue/releases/) and in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/vue/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/vue/release-notes/`.
