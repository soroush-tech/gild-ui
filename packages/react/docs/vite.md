# Compile styles at build time

`@gild-ui/react/vite` has `vite build` write the static CSS of the app's styled components to CSS files, so that the browser does not work those rules out when the page starts. It is the compiler of the styling engine for Vite, with what a Gild UI app needs around it; the run-time half, `compiled()`, is [`@gild-ui/react/compiled`](./compiled.md). An app never imports the engine's packages for it.

```ts
import { gild } from '@gild-ui/react/vite'
```

> **Alpha.** This needs UmberStyle 0.25, which Gild UI 0.5 is built on while it is an alpha. Read [Limits](#limits) before you turn it on: an app that installs Gild UI from npm cannot use it through Gild UI alone on this alpha, and Next.js is not covered.

A styled component is a base that never changes and the styles that read props. The build writes the class of the base to the CSS file of its chunk and tells the component its name; the styles that read props still run in the browser, and win over the base. The class names, the rules and the components are the same as without the compiler. `vite dev` is not changed.

## Set-up

`vite.config.ts`: add `gild()` after the plugin of React. It has no options.

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { gild } from '@gild-ui/react/vite'

export default defineConfig({
  plugins: [react(), gild()],
})
```

`gild()` is the engine's plugin, and a second one that puts every package of Gild UI in `ssr.noExternal`: the build runs the app's modules in Node, and Gild UI has to use the engine that the setup module configures there. Both run in `vite build` and in the config for `serve` the build makes to run the modules; do not give them `apply: 'build'`.

The setup module: add `compiled()` to the plugins of `configure`, and call `setup()` at the end of the file, so that importing the module configures the engine. The build finds this module by its `compiled()`, and runs it in Node.

```ts
// src/theme/setup.ts
import { configure } from '@gild-ui/react/engine'
import { compiled } from '@gild-ui/react/compiled'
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

The server sends the CSS of each page in style elements, as without the compiler, and the CSS files of the build have to stand before them; Vike puts the files first in the head, so a Vike app has the right order with every set-up of [server rendering](./server.md).

- **`<CacheProvider value={styleCache}>` and `styleServer` stay as they are.** With `compiled()`, `configure` makes `styleCache` the cache the engine made, so the components, the provider and the extraction share one cache, as without the compiler. Read `styleCache` where it is used, after `setup()` has run: a module that copies it into a variable of its own before that keeps the library's first cache.
- `leaveOut(styles, files)` of [`@gild-ui/react/compiled`](./compiled.md) leaves the static styles of the CSS files that every page links out of the HTML. It is optional: without it the page looks the same and its HTML is larger.

**Vike** needs two more lines in `vite.config.ts`. The build resolves the config as for a development server in production mode to run the modules, and Vike's plugin refuses that: leave it out then. And the entries of Vike are modules only its plugin knows, so the setup module is added to the entries of the browser build.

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import vike from 'vike/plugin'
import { gild } from '@gild-ui/react/vite'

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

## Limits

- **An app that installs Gild UI from npm stops in `vite build` on UmberStyle 0.25.0-alpha.0 and alpha.1**: `no module that the entries of the build import uses compiled()`. The build looks for `compiled()` in the app's modules and not in `node_modules`, so the one re-exported by `@gild-ui/react/compiled` is not found. A package linked from the workspace works. Gild UI waits for UmberStyle to find it; until then the compiler is for trying out, not for an app.
- **Next.js is not covered**: see [the Next.js page](./next.md#compile-styles-at-build-time).
- **Animations that start with `on('enter')` of the motion package do not play in Safari and Firefox with `compiled()`** on this alpha (UmberStyle #383). No component of Gild UI uses `on('enter')`; an app's own do.
- The CSS files need a style policy that allows them (`style-src 'self'` next to the nonce), and the order of the files needs constructed style sheets (`adoptedStyleSheets`), which every supported browser has.
- `@gild-ui/react` depends on `@umber-style/vite-react`, whose peer `vite` is required: a package manager installs Vite also in an app that does not build with it, until UmberStyle makes the peer optional.

## What it exports

| Export   | What it is                                                                                                                                      |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `gild()` | The plugins of `vite.config.ts`: the engine's compiler for React, and every package of Gild UI in `ssr.noExternal`. An array; it has no options |

It runs in the config of Vite alone, never in a page. Its peer is `vite` 8, optional: an app that does not build with Vite does not install it for Gild UI.
