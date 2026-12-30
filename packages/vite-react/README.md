# @gild-ui/vite-react

[![npm version](https://img.shields.io/npm/v/@gild-ui/vite-react.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/vite-react)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=vite-react)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=vite-react)
[![license](https://img.shields.io/npm/l/@gild-ui/vite-react.svg?cacheSeconds=86400)](./LICENSE)

The build-time compiler of Gild UI for React apps built with Vite. `vite build` writes the static CSS of the app's styled components to CSS files, so that the browser does not work those rules out when the page starts. It is the compiler of the styling engine for Vite, with what a Gild UI app needs around it. An app never imports the engine's packages for it.

```sh
npm i @gild-ui/vite-react
```

```ts
// vite.config.ts
import { gild } from '@gild-ui/vite-react'
// src/theme/setup.ts
import { compiled } from '@gild-ui/vite-react/runtime'
```

It is a package of its own because it needs Vite, which an app that does not build with Vite must not install. Its peers are `@gild-ui/react`, `react` and `vite` 8; it is released with the rest of Gild UI, at the version of `@gild-ui/react`, and an app installs the two at the same version: `compiled()` has to be told of the cache of the engine that `@gild-ui/react` configures. The Vue twin is [`@gild-ui/vite-vue`](../vite-vue).

A styled component is a base that never changes and the styles that read props. The build writes the class of the base to the CSS file of its chunk and tells the component its name; the styles that read props still run in the browser, and win over the base. The class names, the rules and the components are the same as without the compiler. `vite dev` is not changed.

## Set-up

`vite.config.ts`: add `gild()` after the plugin of React. It has no options.

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { gild } from '@gild-ui/vite-react'

export default defineConfig({
  plugins: [react(), gild()],
})
```

`gild()` is the engine's plugin, and a second one that puts every package of Gild UI in `ssr.noExternal`: the build runs the app's modules in Node, and Gild UI has to use the engine that the setup module configures there. Both run in `vite build` and in the config for `serve` the build makes to run the modules; do not give them `apply: 'build'`.

The setup module: add `compiled()` to the plugins of `configure`, and call `setup()` at the end of the file, so that importing the module configures the engine. The build finds this module by its `compiled()`, and runs it in Node.

```ts
// src/theme/setup.ts
import { configure } from '@gild-ui/react/engine'
import { compiled } from '@gild-ui/vite-react/runtime'
import { themes } from './themes'

export function setup(): void {
  configure({ serverTheme: themes.light, plugins: [compiled()] })
}

setup()
```

- **Keep `configure` in a file of its own**, as the setup module is: the build cannot run a file that also mounts the app.
- **One module uses `compiled()`.** Two are an error that names both.
- **Give `configure` no `cache`.** With `compiled()` the engine makes the cache itself, with the key and the options of `styleCache`, so that the plugin is told of it. A `cache` of your own stops the build: importing the setup module does not configure the default style.
- The other calls of `setup()` stay as they are: the same call again does nothing.

## Pages rendered on a server

The server sends the CSS of each page in style elements, as without the compiler, and the CSS files of the build have to stand before them; Vike puts the files first in the head, so a Vike app has the right order with every set-up of [server rendering](../react/docs/server.md). An app that streams a document whose `<html>` React renders gives the CSS files to `preinit` of `react-dom` with a `precedence` of their own, in that component, and renders no `<link>` for them: on React 19.1 a `<link precedence>` in `<head>` puts the files after the style elements ([the engine's page](https://github.com/soroush-tech/umber-style/blob/main/docs/vite.md#pages-rendered-on-a-server)).

- **`<CacheProvider value={styleCache}>` and `styleServer` stay as they are.** With `compiled()`, `configure` makes `styleCache` the cache the engine made, so the components, the provider and the extraction share one cache, as without the compiler. Read `styleCache` where it is used, after `setup()` has run: a module that copies it into a variable of its own before that keeps the library's first cache.
- `leaveOut(styles, files)` of `/runtime` leaves the static styles of the CSS files that every page links out of the HTML ([below](#leaveoutstyles-files)). It is optional: without it the page looks the same and its HTML is larger.

**Vike** needs two more lines in `vite.config.ts`. The build resolves the config as for a development server in production mode to run the modules, and Vike's plugin refuses that: leave it out then. And the entries of Vike are modules only its plugin knows, so the setup module is added to the entries of the browser build.

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import vike from 'vike/plugin'
import { gild } from '@gild-ui/vite-react'

export default defineConfig(({ command, mode, isPreview }) => {
  // How the build resolves this config to run the modules of the app.
  const isCompiling = command === 'serve' && mode === 'production' && !isPreview
  return {
    plugins: [react(), ...(isCompiling ? [] : [vike()]), gild()],
    environments: {
      client: { build: { rolldownOptions: { input: { setup: 'src/theme/setup.ts' } } } },
    },
  }
})
```

## What is compiled

- **The app's own components**: a `const` exported by its module, made by `styled` of `@gild-ui/react` (or `@gild-ui/react/styled`), whose first styles read no prop but `theme`. A component that nothing renders leaves the CSS, and its code may stay in the JavaScript.
- **Gild UI's own components stay at run time.** The build does not compile the modules of `node_modules`. A package of the same monorepo, linked from the workspace, is compiled like the app's own modules.
- **What stays at run time works as before**: a component that is not exported, whose first style reads a prop, or made in a module that cannot run in Node (the build warns and names it), and everything in `vite dev`.

The build says in one line which components it compiled whose class the browser still works out, and why: a component of a module that reads `localStorage`, `window` or the time where it runs, or that imports such a module of the app. In a monorepo that links Gild UI from the workspace, a module that imports the root `@gild-ui/react` is one: the root reaches `useSwitchTheme`, which reads `localStorage`. Import `styled` from `@gild-ui/react/styled` there. An app that installs Gild UI is not affected.

## The run time: `@gild-ui/vite-react/runtime`

The half of the compiler that runs in the app: the plugin of `configure` that takes the classes of the build's CSS files as written, and a function for a server that leaves their static styles out of the HTML. Both are the engine's, re-exported as they are: the build finds the setup module by its call of the engine's `compiled()`.

```ts
import { compiled, leaveOut } from '@gild-ui/vite-react/runtime'
```

### `compiled()`

The plugin of `configure`, in the setup module, with `gild()` in `vite.config.ts`:

```ts
configure({ serverTheme: themes.light, plugins: [compiled()] })
```

In a production build in a browser the rules that the run time writes go into a constructed style sheet that stands after every CSS file, also one of a chunk that loads late, and so does a copy of the rules a server sent; the classes that the CSS files hold are not worked out or written again. In development, and on a server that does not call `leaveOut`, it changes nothing.

With it, `configure` gives the engine no cache: the engine makes the cache, with the key and the options of the library's own, because it tells the plugin of a cache only when it makes it. `configure` then makes `styleCache` of [`@gild-ui/react/engine`](../react/docs/engine.md#cacheprovider-and-stylecache) that cache, so `<CacheProvider value={styleCache}>` and `styleServer` work as without the compiler. An app without `compiled()` is not changed.

### `leaveOut(styles, files)`

For a server, or a script that prerenders pages: the static styles of the CSS files `files` are left out of the HTML that it renders from then on. `styles` is the content of `.vite/umber.json`, which `vite build` writes beside the CSS files of the browser build; `files` are their names in the manifest of Vite (`build: { manifest: true }`). Call it once, when the server starts, in the code the build of the server bundles:

```ts
import { readFileSync } from 'node:fs'
import { leaveOut } from '@gild-ui/vite-react/runtime'

if (import.meta.env.PROD) {
  const read = (file: string) => JSON.parse(readFileSync(`dist/client/.vite/${file}`, 'utf8'))
  leaveOut(read('umber.json'), read('manifest.json')['index.html'].css)
}
```

Name only the files that every page links: a page that does not link one would have no static style for its components until its script has run. Without the call a page looks the same and its HTML is larger.

## Limits

- **An app that installs Gild UI from npm stops in `vite build` on UmberStyle 0.25**: `no module that the entries of the build import uses compiled()`. The build looks for `compiled()` in the app's modules and not in `node_modules`, so the one re-exported by `@gild-ui/vite-react/runtime` is not found. A package linked from the workspace works. UmberStyle 0.26 lifts it (`umber({ packages })`, [umber-style#396](https://github.com/soroush-tech/umber-style/issues/396)); until then the compiler is for trying out, not for an app.
- **Next.js is not covered**: see [the Next.js page](../react/docs/next.md#compile-styles-at-build-time).
- The CSS files need a style policy that allows them (`style-src 'self'` next to the nonce), and the order of the files needs constructed style sheets (`adoptedStyleSheets`), which every supported browser has.
- `vite` is a required peer, as it is of `@umber-style/vite-react`, until UmberStyle 0.26 makes it optional ([umber-style#395](https://github.com/soroush-tech/umber-style/issues/395)). It is a package of its own, so an app that does not build with Vite installs neither.

## Exports

| Entry       | Export                    | What it is                                                                                                                                      |
| ----------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`         | `gild()`                  | The plugins of `vite.config.ts`: the engine's compiler for React, and every package of Gild UI in `ssr.noExternal`. An array; it has no options |
| `./runtime` | `compiled()`              | The plugin of `configure({ plugins })` for an app built with `gild()`                                                                           |
| `./runtime` | `leaveOut(styles, files)` | For a server: leaves the static styles of the CSS files `files` out of the HTML                                                                 |
| `./runtime` | `CompiledStyles` (type)   | The type of `styles`: what each CSS file holds, the content of `.vite/umber.json`                                                               |

`gild()` runs in the config of Vite alone, never in a page; `/runtime` runs in the setup module, on the server and in the browser.

## Release notes

What changed in each version is in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/vite-react/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/vite-react/release-notes/`.

## License

[MIT](./LICENSE)
