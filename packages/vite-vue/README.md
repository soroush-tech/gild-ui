# @gild-ui/vite-vue

[![npm version](https://img.shields.io/npm/v/@gild-ui/vite-vue.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/vite-vue)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=vite-vue)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=vite-vue)
[![license](https://img.shields.io/npm/l/@gild-ui/vite-vue.svg?cacheSeconds=86400)](./LICENSE)

The build-time compiler of Gild UI for Vue apps built with Vite. `vite build` writes the static CSS of the app's styled components to CSS files, so that the browser does not work those rules out when the page starts. It is the engine's compiler for Vue, with what a Gild UI app needs around it. An app never imports the engine's packages for it.

```sh
npm i @gild-ui/vite-vue
```

```ts
// vite.config.ts
import { gild } from '@gild-ui/vite-vue'
// src/theme/setup.ts
import { compiled } from '@gild-ui/vite-vue/runtime'
```

It is a package of its own because it needs Vite, which an app that does not build with Vite must not install. Its peers are `@gild-ui/vue`, `vue` and `vite` 8; it is released with the rest of Gild UI, at the version of `@gild-ui/vue`, and an app installs the two at the same version: `compiled()` has to be told of the cache of the engine that `@gild-ui/vue` configures. It works as the web's twin, [`@gild-ui/vite-react`](../vite-react), whose README has the whole of it; this page has what differs.

The class names and the rules are the same as without the compiler; `vite dev` is not changed.

## Set-up

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { gild } from '@gild-ui/vite-vue'

export default defineConfig({ plugins: [vue(), gild()] })
```

`gild()` goes after the plugin of Vue and has no options. It is the engine's plugin, and a second one that puts every package of Gild UI in `ssr.noExternal`, so that the build, which runs the app's modules in Node, uses the engine that the setup module configures there. Do not give them `apply: 'build'`.

```ts
// src/theme/setup.ts
import { configure } from '@gild-ui/vue/engine'
import { compiled } from '@gild-ui/vite-vue/runtime'
import { themes } from './themes'

export function setup(): void {
  configure({ serverTheme: themes.light, plugins: [compiled()] })
}

// The build finds this module by its compiled(), and runs it: importing it configures the engine.
setup()
```

- **The app's own components are compiled**: a `const` exported by a `.ts` file, made by `styled` of `@gild-ui/vue`. One made in `<script setup>` is made again for each instance, and stays at run time, as Gild UI's own components do, from `node_modules`.
- **Keep `configure` in a file of its own**, and let one module use `compiled()`.
- **Give `configure` no `cache`**: with `compiled()` the engine makes the cache, with the key and options of `styleCache`, and a cache of your own stops the build.
- **A page rendered on a server** keeps `extractPageStyles(styleCache, html, { context })` of `@gild-ui/vue/engine`: with `compiled()`, `configure` makes `styleCache` the cache the engine made. Read it where it is used, after `setup()` has run. Put the style element after the links of the CSS files.

## The run time: `@gild-ui/vite-vue/runtime`

`compiled()`, the plugin of `configure` that takes the classes of the build's CSS files as written, and `leaveOut(styles, files)`, for a server or a prerender script that leaves the static styles of the CSS files every page links out of the HTML. Both are the engine's, re-exported as they are, and work as the web's: [`compiled()`](../vite-react/README.md#compiled) and [`leaveOut(styles, files)`](../vite-react/README.md#leaveoutstyles-files).

## Limits

- **An app that installs Gild UI from npm stops in `vite build` on UmberStyle 0.25** (`no module ... uses compiled()`: the build does not look for it in `node_modules`). A package linked from the workspace works. UmberStyle 0.26 lifts it (`umber({ packages })`, [umber-style#396](https://github.com/soroush-tech/umber-style/issues/396)).
- `vite` is a required peer, as it is of `@umber-style/vite-vue`, until UmberStyle 0.26 makes it optional ([umber-style#395](https://github.com/soroush-tech/umber-style/issues/395)).
- The other [limits](../vite-react/README.md#limits) are the web's.

## Exports

| Entry       | Export                    | What it is                                                                                                                                    |
| ----------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`         | `gild()`                  | The plugins of `vite.config.ts`: the engine's compiler for Vue, and every package of Gild UI in `ssr.noExternal`. An array; it has no options |
| `./runtime` | `compiled()`              | The plugin of `configure({ plugins })` for an app built with `gild()`                                                                         |
| `./runtime` | `leaveOut(styles, files)` | For a server: leaves the static styles of the CSS files `files` out of the HTML                                                               |
| `./runtime` | `CompiledStyles` (type)   | The type of `styles`: what each CSS file holds, the content of `.vite/umber.json`                                                             |

## Release notes

What changed in each version is in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/vite-vue/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/vite-vue/release-notes/`.

## License

[MIT](./LICENSE)
