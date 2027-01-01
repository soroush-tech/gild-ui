# Command line

`@gild-ui/cli` holds Gild UI's command line: `init` sets Gild UI up in
an existing app, `create` starts a new one (RFC #84), `add` adds one library to an app already on
Gild UI (epic #92), and `migrate` moves an app to the latest Gild UI (#137). It is in the family's lockstep set (`packages/packages.md`): it shares the
version of `@gild-ui/react` and is published in the same run, so `@gild-ui/cli` 0.5.0 is the command
line of Gild UI 0.5.0. Up to 0.3.2 it was `@soroush.design/cli`, with a version of its own; those
notes are in `release-notes/former/`. This is the contributor's view. The
user's is [`docs/command-line.md`](./docs/command-line.md), which the docs site's `/cli/` page
renders; [`README.md`](./README.md) is npm's short page, which points there.

## One command line, one way in

| Run as                  | Bin                       | The React range it checks                         |
| ----------------------- | ------------------------- | ------------------------------------------------- |
| `npx @gild-ui/cli init` | `packages/cli/src/bin.ts` | The workspace's React package, read at build time |

An app imports from `@gild-ui/react`, so that is what the command installs, at the version it
was released next to: `src/designSystemPackage.ts` reads it from `packages/react/package.json` when
this package is built, and the bundler keeps only that field. It is a released version, even from
an alpha cli. `src/bin.ts` reads the package's name and its React peer range the same way.

`@gild-ui/react` has no bin and does not depend on this package: an app installs the React
package and never the command line at run time. This package never depends on the package it
installs, so there is no cycle; its `type-tests` read that package's built types by path. Build
and publish the React package before this one, so the version it bundles exists on npm: it is last
in the root `lockstep` list, which is the order a run of the family publishes in. Since it shares the
family's version, the version it installs is its own; it is still read from the React package, as
before the two shared one.

An app counts as set up when it has `@gild-ui/react` as a dependency.

**An app of React Native that runs on the web too** (`isHybridApp`: `react-native` or Expo, with
`react-dom`) is set up with `@gild-ui/react-hybrid` instead, the components written once for both; it
counts as set up when it has that package. The pick is made from the dependencies, with no option: such
an app has one package that fits it, and an app of React Native with no web build is refused, as
`@gild-ui/react-native` is not `init`'s. The hybrid package is in the lockstep family, so it is installed
at the React package's version; its React range is read from `packages/react-hybrid/package.json` at
build time (`HYBRID_REACT_RANGE`). `planInit` writes its own `themes`, `Providers` (every theme,
`ThemeScript` and `Global` for the web, `PortalHost` for a phone) and `setup` into `src/theme`
(`theme` with no `src`), and edits no file: an app of React Native starts in no one standard shape
(`registerRootComponent`, `AppRegistry`, Expo Router's root layout), so the lines to add are printed,
once, when the files are written. `react-native-svg` is never installed - only the app's own tool
(`npx expo install`) picks a version its React Native takes - and a closing line says to add it when
the app has none. `create` has no starter of React Native. Its fixture is `type-tests/init-hybrid`.

**An app of Next.js** (`isNextApp`: `next` in its dependencies) is set up when it has the App Router,
an `app` folder or `src/app` (`findNextBase` of `src/plan/setupWiring.ts`); an app of the Pages Router
alone is refused, and so is a Next.js below the range of `@gild-ui/next` (`NEXT_RANGE`, read from
`packages/next/package.json` at build time), which it never upgrades. `planInit` (`planNextInit`)
writes `themes`, `setup` and `Providers` - a client component, `'use client'` after the marker line -
into `src/theme` (`theme` with no `src`), wires the setup module into `instrumentation.ts` (`setup()` in
`register()`) and `instrumentation-client.ts` (its import) (`wireNextEntries`, the wiring `migrate` uses
too), and edits the root layout as a whole (`src/plan/nextLayout.ts`): the import of the setup module
before its other imports (`addSetupImport`), `ThemeScript` in `<head>`,
`suppressHydrationWarning` on `<html>`, and `<StyleRegistry><Providers>` around what `<body>` holds,
each only when missing, and only in the standard shape (one `<html>`, at most one `<head>`, one `<body>`
that holds something); any other layout gets the lines to add. It installs `@gild-ui/next` with the
React package and the core, or only what the app lacks. It never edits `next.config`: the published
packages need no `transpilePackages` (the workspace fixture lists them only because its packages export
TypeScript source). A `proxy`, `middleware` or `next.config` that sets a Content-Security-Policy is
left as it is, with a line on passing the nonce on. Its fixture is `fixtures/next-app`, the app
`create-next-app` writes (less its fonts and pictures); `src/fixture.test.ts` runs `init` on a copy and
keeps `type-tests/init-next` what it leaves.

**An app of Vike** (`isVikeApp`: `vike` in its dependencies) is set up from Vike 0.4.229 on (the first
to run `+onCreateGlobalContext`), and with vike-react from 0.6.11 on (the first to call `+headHtmlEnd`):
below those, `init` (`findFrameworkVersionRefusal`) stops, as for React. `planInit` (`planVikeInit`)
writes `themes`, `setup` and `Providers` into `src/theme` (`theme` with no `src`), wires `setup()` with
`wireSetup` (Vike's `+onCreateGlobalContext`, edited or written next to the shallowest global file),
and plans the renderer with `src/plan/vikeWiring.ts`. With vike-react it writes two files next to the
shallowest `+config` that imports `vike-react/config`: `+Wrapper`, every page inside
`<CacheProvider value={getStyleCache()}>` and `<Providers>` on the server and in the browser, and
`+headHtmlEnd`, `ThemeScript` and the styles `styleServer` extracts from `pageContext.pageHtmlString`, the
HTML vike-react rendered before it calls the hook - the starter's extraction in vike-react's own hooks.
A `+Wrapper` or `+headHtmlEnd` the app has there already is never edited: it is taken as set up when it
imports the providers or names `styleServer`, else its lines are printed. A streamed page has no HTML
string, so a `stream` in a `+config` (or a `+stream` file) adds a line saying so. An app with render
hooks of its own (`+onRenderHtml`, `+onRenderClient`) gets the lines to add, never an edit, until each
`+onRenderHtml` names `styleServer`; an app with neither gets a pointer to vike-react and the guide, as
its hooks would need its own types for `Page`. Its fixtures are `fixtures/vike-react-app`, the app
`npm create vike -- --react` writes (less its pages that fetch data), and `fixtures/vike-app`, a Vike
app with its own renderer; `src/fixture.test.ts` runs `init` on a copy of each.

**An app of React Router in framework mode** (`isReactRouterApp`: `@react-router/dev` in its
dependencies) is set up from `@react-router/dev` 7.0.0 on. Its root route, `app/root.tsx`, renders the
whole document, and React hoists the engine's `<style href precedence>` elements (written when no
`CacheProvider` is above them) into the head of the server HTML, streaming included, so `init` leaves
the server entry alone and edits the root route only: `planReactRouterInit` writes the theme files into
`app/theme`, and edits the root route with `editNextLayout` of `nextLayout.ts` with `withRegistry: false`
(`ThemeScript` in `<head>`, `suppressHydrationWarning`, `<Providers>` around what `<body>` holds) and
`addSetupImport`, in the standard shape only. An app of `react-router` alone renders in the browser and
is set up as a client-rendered app. Its fixture is `fixtures/react-router-app`, create-react-router's
default template (less Tailwind and its pictures).

**A Vue app** (`isVueApp`: `vue` in its dependencies, and no `react`) is set up with `@gild-ui/vue`
(`VUE_PACKAGE`), its Vue checked against the range of `packages/vue/package.json` (`VUE_RANGE`, read
at build time); it counts as set up when it has that package. `findVueRefusal` takes four shapes and
refuses a Vue app of any other framework (Vike without vike-vue), vike-vue below 0.9.5, the first to
call `+headHtmlEnd`, and a Nuxt below the range of `@gild-ui/nuxt` (`NUXT_RANGE`, read from
`packages/nuxt/package.json` at build time). Each writes the Vue theme files (`planVueThemeFiles`): `themes` and
`setup` of the Vue package, `Providers.vue` (`createVueProvidersSource`, whose marker is a comment of
a template, `VUE_MARKER`; the page's base styles are its own `Global`, as the Vue package has no
`globalStyles` of the React package's) and `plugins` (`createVuePluginsSource`, `installPlugins(app)`,
the one place a library's Vue plugin goes):

- **vike-vue** (`planVikeVueInit`, `src/plan/vikeVueWiring.ts`): `setup()` in `+onCreateGlobalContext`
  (`wireSetup`), and next to the shallowest `+config` that imports `vike-vue/config`, `+headHtmlEnd`
  (`extractPageStyles(getStyleCache(), pageContext.pageHtmlString, { context: pageContext.ssrContext })`,
  with the theme script), `+onCreateApp` (`installPlugins(pageContext.app)`) and `+Layout.vue`, written,
  or edited with `wrapVueLayout` in its standard shape (one `<template>` and one `</template>` at the
  start of a line, a `<script setup>` or no script). Its fixture is `fixtures/vike-vue-app`.
- **A Vue app rendered in the browser** (`planVueSpaInit`, `src/plan/vueSpaWiring.ts`): the one file
  that calls `createApp(` of vue gets the setup import first (`addSetupImport`) and `installPlugins`
  (`addInstallPlugins`), and the root `.vue` it imports for `createApp` is wrapped with
  `wrapVueLayout`. Its fixture is `fixtures/vue-app`, create-vue's app with TypeScript and Vue Router.
- **Astro with `@astrojs/vue`** (`planAstroVueInit`, `src/plan/astroVueWiring.ts`): the setup
  integration (`wireSetup`), `src/vueApp` named by `vue({ appEntrypoint })` (one edit of the config
  holds both changes) and `src/middleware`, which puts `extractPageStyles` of the page's HTML in its
  head; each Vue part is an app of its own, so the line on `<Providers>` is printed. Its fixture is
  `fixtures/astro-vue-app`.
- **Nuxt** (`planNuxtInit`, `src/plan/nuxtWiring.ts`): the theme files in `app/theme` (`theme` with no
  `app` folder, `findNuxtBase`), the setup giving the engine `themeCookie()` (`NUXT_SETUP_PLUGINS`),
  `app/plugins/gild` (`createNuxtPluginSource`, `installPlugins(nuxtApp.vueApp)`), Gild UI's module in
  `nuxt.config` (`addNuxtModule`: `modules` and `gild: { setup, themeScript }`, in its standard shape -
  one `export default defineNuxtConfig({` line, no `gild` key, `modules` on one line) and `app.vue`
  wrapped with `wrapVueLayout`. The module runs the setup and puts each page's styles and the theme
  script in its head, so init writes no renderer hook. It installs `@gild-ui/nuxt` (`NUXT_PACKAGE`)
  with the Vue package and the core, or what the app lacks. Its fixture is `fixtures/nuxt-app`, the
  minimal template of `npm create nuxt`.

The bin is `soroush-design`, the name it had under the former package, so scripts that call it keep
working; `npx @gild-ui/cli` runs it, as the package has no other bin.

## Layout

- `src/main.ts` reads the command line, and holds the help: `USAGE` with no command, and `HELP`,
  each command's own, which `<command> --help` and a wrong option print. `src/init.ts` runs
  `init`, and `src/create/` runs `create`.
- `src/detect/` reads the app: its package manager, React, its root, a workspace's apps.
- `src/plan/` works out every change from what `detect` read, writing nothing: the files, the
  root's edit, the install; `nextLayout.ts` the edit of a Next.js root layout (and of React Router's
  root route), `vikeWiring.ts` the renderer of a Vike app. It reads files only through `InitFacts.readFile`. `setupWiring.ts`
  holds where an app runs `setup` (the module that configures the engine, once for the whole
  program, and calls `setup()` at its end, so importing it configures the engine): the entry of each
  framework `detect.findFramework` names. An entry imports it before any other import
  (`addSetupImport`: the root of a Vite or React Router app, its server entry, Next.js's
  `instrumentation-client.ts` and root layout, the setup files of the tests), so the modules it imports
  run after it and one that styles as it loads finds the engine configured (#339); a hook calls
  `setup()` (Vike's `+onCreateGlobalContext`, Next.js's `register()`, an Astro integration). `init` uses
  it for the root of a client-rendered app and `migrate` for every framework; both follow the safety
  rules: it edits a file only in the standard shape and prints the lines to add for any other. An entry
  that imports the module below other imports, as `init` wrote it before 0.5, is not edited:
  `describeLateSetup` adds a note on moving it up, and `planInit` one for a setup module of its own that
  does not call `setup()` itself (`isSetupRunOnImport`), and one for a `"sideEffects"` of `package.json`
  that would let a bundler drop the import.
- `src/apply/` writes the plan, taking every change back when a write fails.
- `src/templates/` holds the files `init` writes. Each starts with `MARKER`
  (`// Set up by Gild UI (@gild-ui/cli init).`), which is how a second run tells its own files
  from the app's. A file that starts with an earlier marker, `// Set up by Gild UI (@soroush.design/cli init).`,
  `// Set up by @gild-ui/react init.`, the former library name or `@soroush.tech/design-system`, is
  still init's own.
- `src/migrate/` runs `migrate`: `migrate.ts` is the runner, `steps/` holds the steps.
- `src/add/` runs `add` - see below.
- `src/closing.ts` holds the lines both commands end on: the fonts, and the agent suggestions.
- `src/registry.ts` is `--tag` of `init` and `create`: the version of an npm tag (`alpha`, `rc`), or
  a version checked to be on npm, read from the registry before anything is planned. A prerelease is
  written exactly (`toDeclaredRange` of `src/migrate/versions.ts`, as `migrate --to` writes one), a
  stable version with a caret; the tests answer through `readVersions`, with no network.

## How `create` works, and where a starter plugs in

`create` is the same for every framework. A starter, in `src/create/starters.ts`, only supplies
the files: `createFiles(facts)` gets the name, the language, the scheme, whether to add the
sample data pages, and the React package's version, and returns each file by its path from the app's folder, its `package.json` among them.
`create` does the rest:

1. It reads the options, and asks for what it was not told, in a terminal only.
2. It checks the name (a package name with no scope, since it names the folder too) and the
   folder: new, or empty. A folder that holds anything is refused.
3. It plans: the starter's files, and `<package manager> install` with no scripts. The package
   manager is the one that ran it, read from `npm_config_user_agent`; a new app has no lockfile.
4. It shows the plan with `formatPlan`, and writes with `applyPlan` after a yes.
5. It installs. It runs no git: committing the new app is the person's.

When a write or the install fails, it takes the app away: the folder it made, or what it wrote in
the empty folder it was given. To add a starter, add it to `STARTERS`; the first one is the
default.

### The workspace

A starter writes the app alone. For the workspace layout (the default), `src/create/workspace.ts`
moves its files to `apps/web` and adds the root's: `package.json` with the workspaces and the
scripts that run the app's, one for each script the app's own `package.json` has (each package
manager's own workspace command, no task runner),
`pnpm-workspace.yaml` for pnpm, a README, a `.gitignore`, and `services/.gitkeep`. The starter is
told the app's package name, `@<name>/web`. The workspace adds no source, so it has no type-test
fixture of its own; two `create-smoke` rows build it from the root.

### The templates

A starter's files are real files, in `templates/<framework>/ts/`, as `templates/templates.md`
says: a `base/` app, then a layer per rendering, the sample data and each library
(`with/<library>/`), laid one over the other by `src/create/template/`. Where several choices
meet in one file, it marks its lines with `// @if <condition>` (`{/* @if */}` in JSX,
`<!-- @if -->` in Markdown), and `create` keeps the lines whose condition holds. Two rules keep a
template a file the tools can read:

- **Every branch is whole:** a statement, a JSX element, a list item. With all its branches in
  it, a template must parse, since the formatter and the JavaScript build read it that way; two
  returns or two declarations of a name are fine, a half-open element is not.
- **TypeScript's own lines are marked `// @if ts`** when stripping the types would leave something
  behind, such as the doc comment over an interface. `// @if ts` and `// @else` also hold two
  forms of a statement where the JavaScript is not the TypeScript stripped (zustand's
  `create<State>()(...)`, Astro's `getStaticPaths`).

`templates/<framework>/js/` is made from the `ts/` folder by `scripts/gen-templates.mjs` (the types
taken out by `ts-blank-space`, the paths a text names turned to `.js`, then the formatter), which
`pnpm build` runs before tsdown and the tests run in their global setup; git ignores it. `create`
only copies and chooses, with nothing to strip or format at run time. Lint skips `templates/`, since a
template is not a program until its markers are applied; the apps it writes are linted and
typechecked as the `type-tests/create-*` fixtures, which the starters' tests keep in step.

What stays in code: `package.json` (its packages come from the choices, at the versions in this
package's own `devDependencies`), and the themes, `Providers` and `setup`, which are `init`'s templates
(`src/templates/templates.ts`); the starters run the setup module with their own files (Vike's
`+onCreateGlobalContext`, an integration in `astro.config.mjs` and Next.js's `instrumentation.ts`
call `setup()`; `main.tsx`, Next.js's `instrumentation-client.ts` and root layout, and the tests import
it before any other import). `src/create/starters.test.ts` checks that every starter, in both
languages, imports it first, and that no starter's `package.json` says `"sideEffects"`.

### The Vue starters

A starter has a `ui` (`react`, `vue`); `create` asks for it first when the starters it may pick hold
both (`--ui`, and a `--framework` names its own, refusing another `--ui`), then offers that UI's
frameworks and libraries (`getUiLibraries`; `findUiConflict` refuses a library of the other UI). The
Vue starters share `src/create/vueFiles.ts`: the theme files `init` writes too (`plugins` holding each
library's `VUE_PLUGINS` entry) and `createVuePackageJson` (`@gild-ui/vue`, the libraries' Vue
packages, Vitest with Vue Test Utils, and in TypeScript vue-tsc on TypeScript 6,
`TYPESCRIPT_6_RANGE`: vue-tsc reads TypeScript's own API, which TypeScript 7 has not).

- `templates/vike-vue/` (`vike-vue`, isomorphic or SSR): vike-vue renders the pages; `+headHtmlEnd`
  extracts each page's styles with its render context, `+Layout.vue` renders `Providers.vue`,
  `+onCreateApp` installs the plugins. vike-vue takes an object from `+data`, so the list is `{ items }`.
  Its fixtures are `type-tests/create-vike-vue`, `-ssr` and `-libraries`.
- `templates/vue-router/` (`vue-router`, SPA): `src/main` imports the setup module first and mounts
  `installPlugins(createApp(App)).use(router)`. Its fixtures are `type-tests/create-vue-router` and
  `-libraries`.
- `templates/astro-vue/` (`astro-vue`, SSR or SSG): each Vue part renders inside `Providers.vue`,
  `src/middleware` puts each page's styles in its head (on the server, and at build time for a
  prerendered page), and `src/vueApp` is `@astrojs/vue`'s `appEntrypoint`. Its fixtures are
  `type-tests/create-astro-vue-ssr`, `-ssg` and `-libraries`.

- `templates/nuxt/` (`nuxt`, SSR): Gild UI's module, `@gild-ui/nuxt`, in `nuxt.config.ts` runs the setup
  and puts each page's styles and the theme script in its head; the theme files are in Nuxt's code
  folder, `app/theme` (`createVueThemeFiles` with `codeFolder: 'app/'`), the setup giving the engine
  `themeCookie()`; `app/app.vue` renders `Providers.vue`, `app/plugins/gild` installs the plugins, and
  `app/error.vue` is the 404 page. The pages read the sample data as they render, an unknown id a
  `createError` of 404. With msw, `app/plugins/msw.client` starts it, and `dev` and `build` copy its
  worker into `public/` (`msw init public --no-save`): Nuxt serves only its build's own folder of
  assets, so msw's Vite plugin cannot ship the worker. Its fixtures are `type-tests/create-nuxt` and
  `-libraries`; `test:types` reads their `.ts` files with settings of their own, as the app's
  `tsconfig.json` reads what `nuxt prepare` writes.

`test:types` typechecks their `.ts` files with tsc, reading a component as `type-tests/vue-shim.d.ts`
says; the smoke test runs vue-tsc (and `astro check`) on a whole app.

### The Astro starter

`templates/astro/` writes an Astro app whose React parts are islands. Astro renders an island
with plain `react-dom/server`, not as a server component, so Gild UI needs no
`'use client'`, and the styling engine writes each island's styles into its HTML with no
extraction. Each island is its own React root: each is exported inside `withIsland` (`src/theme/Island`), which
renders it inside the theme - and the query client and the Redux store, one of each in the
browser for every island - so its hooks find them; the header's
`<Providers>` draws the base styles once a page, and every island's provider holds all the themes,
so the switch in the header (`useSwitchTheme`) changes the theme of every island at once, and
`ThemeScript` in the layout's head puts the stored choice on `<html>` before the first paint. With islands (SSR), the layout has Astro's `<ClientRouter />` and a
script on `astro:before-swap` that carries the theme on `<html>` to the next page, keeps the engine's style elements and markers (the very ones its
cache writes into) in the head, which the router would otherwise replace, and moves the next page's inline styles there, except its base styles, which
the header draws. SSR adds `output: 'server'` with `@astrojs/node` standalone, and an item route
that reads its id on each request (`Astro.rewrite('/404')` for an unknown one).
The home page's counter and greeting are islands of their own with `client:only`, children of
the `Home` island: what they show lives in memory (a store, the query cache), so an island that
hydrates again after the router moves back cannot meet a stale copy in the HTML. msw's switch is
`PUBLIC_MSW` (Astro hands the browser only `PUBLIC_` variables), and `src/data/api` waits for the
worker before each request. `Starter.renderings` lists `ssr` and `ssg`, not
`isomorphic`: an `.astro` page never renders in the browser, so the client router fetches each
next page's HTML, which is not what isomorphic means here. Its fixtures are
`type-tests/create-astro-ssr` and `-ssg`, and `-libraries` (SSR, TanStack Query, msw, zustand,
React Hook Form) and `-more` (SSR, SWR, Redux Toolkit): `test:types`
checks their TypeScript, and the smoke test runs `astro check` on a whole app. `astro check` takes
TypeScript 6 at most, so the starter's TypeScript is this package's `typescript-astro` alias.

### The Vike starter

`templates/vike/` writes a Vike app with no renderer package, rendered as the developer picks:

- `isomorphic` (`base/`): every page prerendered at build time, then client routing.
- `ssr/`: `server: true`, Vike's built-in server, renders each page on request, with client
  routing after; `+data` runs on the server, and there is no `+onBeforePrerenderStart`.
  `npm start` runs `node dist/server/index.mjs`.
- `ssg/`: `Page` and `Layout` load at build time only, and there is no `+onRenderClient`, so a
  page ships no script; the layout has no scheme switch.

`+onRenderHtml` renders the page with `styleServer` from `@gild-ui/react/server` (Gild UI's
cache, `getStyleCache()`; no `@umber-style/*` dependency in the app), and
puts the styles it used in the head, after `ThemeScript`, which puts the stored theme on `<html>`
before the first paint; `+onRenderClient` hydrates it with the same cache. Both render `PageShell`,
the page inside `+Layout`, which renders `<Providers>` (every theme of the app) and the header's
`SchemeSwitch`, which switches the theme with `useSwitchTheme`.

The libraries are asked by job (`src/create/libraries.ts`: a library's `group` is its question),
and every choice shows in the app: the home page's `Counter` keeps its count in the state library
or its own state, its `Greeting` reads `src/data/api` through the data library, the form sends
through it, and msw answers each of those calls. The fixtures: `type-tests/create-vike`, `-ssr`
and `-ssg` for the renderings, `-libraries` (TanStack Query, msw, zustand), `-jotai` and
`-more` (SWR, msw, Redux Toolkit, React Hook Form) for the libraries. Vitest is in every app,
in the base layer; with msw, `with/msw/` adds msw's Node server and the tests' setup.

### The React Router starter

`templates/react-router/` writes the SPA, the only rendering it has and the only starter for it:
React Router's data mode on Vite, with `index.html` loading `src/main`, which imports
`src/theme/setup` before any other module, then creates the router
from `src/routes` with `createBrowserRouter`. Every page is a child of a pathless route with an
`errorElement`, inside `src/pages/Layout`, so a path with no page (`*`), a loader's 404 and a
render error all show `ErrorPage` in the layout. The layout renders `<Providers>` and the query
client, as Vike's `+Layout` does; the Redux store is provided in `src/main`, above the router. An SPA
has no server HTML for `ThemeScript` to run in: the provider applies the stored theme as it mounts.
Gild UI's `Link` always renders an `<a>`, so `src/components/RouterLink` gives it
`useHref` and `useLinkClickHandler` to move with no reload. With the sample data and no data
library, `items/loader` and `item/loader` read `src/data/items` (`data(..., { status: 404 })` for
an unknown id); with TanStack Query or SWR there is no loader, the pages query `src/data/api`,
and msw answers `/api/items`. msw starts with a top-level `await` in `src/main`, before the
router. Its fixtures are `type-tests/create-react-router`, `-libraries` (TanStack Query, msw,
zustand, React Hook Form), `-more` (SWR, Redux Toolkit, React Hook Form) and `-jotai`.

### The Next.js starter

`templates/next/` writes an app of the App Router, isomorphic, the only rendering it has: every page
a server component prerendered by `next build`, then the router moves between them. The root layout,
`src/app/layout.tsx`, imports the setup module before any other import (the build prerenders without
`register()`), renders
`ThemeScript` in its head and, in its body, `StyleRegistry` of `@gild-ui/next`, then `<Providers>`
(init's, a client component), `src/components/Header` (a server component, which reads the theme with
`useTheme`) and the page. `src/instrumentation.ts` calls `setup()` on the server, and
`src/instrumentation-client.ts` imports the setup module in the browser. The counter, the switch and `src/components/RouterLink` (Gild UI's
`Link`, moving with `useRouter().push`) are client components; `not-found.tsx` is the 404 page. With
the sample data, `src/app/items/[id]/page.tsx` lists its pages with `generateStaticParams`, and
`dynamicParams = false` makes an unknown id the 404 page. `next.config` is empty: Next.js reads the
published packages as they are. `Starter.hasLibraries` is `false`: a library would need a client
provider of its own in the layout, which is not written yet, so `--with` is refused. The app's
`typecheck` runs `next typegen` first, for the types of the routes; its fixture is
`type-tests/create-next` (TypeScript, sample data). `create` writes no `AGENTS.md`: `next dev` writes
its own unless the app sets `agentRules: false`.

## How `add` works

`add <name>` applies one of create's libraries to an app that exists and is on Gild UI - set up by
`create` or `init`. It keeps init's safety rules:

1. `add.ts` finds the app: the folder, or the one package on Gild UI in a workspace's root. It
   refuses an app with no `@gild-ui/react` (or `@gild-ui/react-hybrid`), pointing to `init`; a
   library whose recipe the app cannot take (msw with no Vite, the form with no `@gild-ui/react`);
   and a second library of one job (`GROUP_JOBS` of `create/libraries.ts`), as `create` refuses two.
2. `planAdd.ts` plans, reading files only through `AddFacts.readFile`: the recipe's files, from
   `templates/add/<ts|js>/<library>/` (rendered by create's template code, with the flags `ts` or
   `js`, `next`, `nuxt` and `vitest`; a file under `src/` goes in the app's code folder, the one above init's
   `theme/`, and any other, as `.env`, in its root), each only where the app has none - one with other
   content is skipped and never overwritten; the provider, inside init's `Providers` in their standard
   shape (its one `children` passed on, wrapped in a `createElement` call, and two imports after the
   last); the install of the packages the app lacks, by name and range from this package's own
   devDependencies (`create/versions.ts`), with the app's package manager and no scripts; and, for what
   it cannot edit, the lines to add.
3. It shows the plan with `formatPlan`, applies it with `applyPlans` after a yes (`--yes`), taking
   every change back when a write fails, then installs.

In a Vue app (`getAppUi`: it has `@gild-ui/vue`), a library is refused when it is not of Vue, its
packages are the Vue ones (`getLibraryPackages(names, 'vue')`), its templates render with the flag
`vue` (`react` otherwise), and its plugin (`VUE_PLUGINS` of `create/libraries.ts`) goes above
`return app` in init's `theme/plugins` (`addVuePlugin`), in place of a provider; any other shape gets
the lines to add. A Nuxt app (`isNuxtApp`) builds with Vite of its own, which it does not list: msw is
not refused there, its recipe renders with the flag `nuxt`, which writes `plugins/msw.client` (it starts
the mock API), and its lines say to copy the worker into `public/` in place of msw's Vite plugin.

`recipes.ts` holds what no template can say: the provider of each library (TanStack Query's client,
Redux's store), what it needs of the app, and the closing lines. A second run finds the files, the
provider's import and the packages, and changes nothing (exit code 3). The form of React Hook Form is
a component, `components/MessageForm`, not create's `/form` page: an app that exists has its own
routes, so it is left to the developer to render. msw's start in the browser, its Vite plugin and
its test setup are files of the app's own shape, so `add` prints those lines.

The exit codes, and `--json`, are migrate's: `0` added and nothing left, `2` added with lines left to
add, `3` nothing to add, `1` refused, taken back, or the install failed; a dry run exits as the run
would.

## How `migrate` works, and how to add a step

`migrate` moves an app forward, from `@soroush.tech/design-system` 2.x or any released Gild UI
version, to the latest version the command line carries (or `--to <version>`; with none, a
prerelease command line moves the app to its own version, `defaultTarget` of `chain.ts`, as the release
it leads to is not on npm yet). It reuses init's
safety rules and machinery: `io`, `prompt`, `isApproved`, `detectPackageManager`,
`applyPlans` (`applyPlan` for several plans, with one undo list) and the install command.

1. **Detect** (`detectVersion.ts`, `detectStart`): the oldest version the app is on. A package's
   version is the lowest version of the range in `package.json`, or the one in
   `node_modules/<package>/package.json` when that is later on the same line of releases (its major,
   below 1.0 its minor); an install behind `package.json` means the app was moved and not installed
   yet, which keeps a second run a no-op. An install on a later line than `package.json` asks for
   stops the run before any step is chosen: the user installs first. The steps are tried by `to.version`,
   the earliest first, and a step's packages in its own order: the first step whose `from` matches a
   package the app lists is where the run starts, so an app on `@soroush.tech/design-system` 2.x
   and `@gild-ui/vue` 0.1 starts at 2.x, not 0.1. A step the app took is passed over: it lists the
   step's `to.package` at `to.version` or later, and the step's `isPending`, when it has one, does
   not say otherwise from the app's own files (`readAppFiles`, the files the steps are given). The
   2.x step keeps the old package when a file reads one of its files by path, so the package list
   cannot tell: its `isPending` (`pending.ts`) is whether a source file still imports a module of an
   old package that the step moves - an `import`, `export ... from`, `import()` or `require` - and not
   a file read by path (`?raw`, `package.json`, `npm/@soroush.tech/...`) nor an import the step leaves
   to a person (`IMP-UNKNOWN`, `IMP-SPLIT`). With no step matching, the package the app lists of those
   the steps start from or end on, newest first: it is on the target, or no step starts from it.
2. **Chain** (`chain.ts`): the steps ordered by `to.version`; from where the app starts, the step
   whose `from` matches (`startPackages`: its package, or one of its family), then from where it
   ends (`endOf`), until the target: every step from the oldest, none skipped, each on what the one
   before left. Every breaking release adds its step to the end (`2.x -> 0.1.0 -> 0.2.0 -> 0.3.0 -> 0.4.0 -> 0.5.0 -> ...`).
   **A `--to`** (`targetSteps`) takes every step on the way to it - one that ends on it or before it,
   or whose version it is a prerelease of (`0.3.0-alpha.1` of `0.3.0`: the alpha holds the step's
   changes) - and makes the last of them end on the target (`endOnTarget`): the app's package and the
   packages of its scope the step adds or updates at its own version take the target, in the range
   style they were written in, and a prerelease exactly, since `^0.1.0` admits none. `--to 0.2.1`
   runs the steps up to 0.2.0's and sets `^0.2.1`; `--to 0.2.1-alpha.0` the same steps, and
   `0.2.1-alpha.0`. No step for the version is a message: already there (status `nothing`); a version
   no step starts from, a `--to` that is no version, before the first step, or before the version the
   app is on (status `refused`). An app already on a prerelease of the last step's version (`0.1.0-alpha.4`,
   target `0.1.0`), or past it with a later target (on `0.3.0`, `--to 0.3.1`), has no step to take:
   the message (status `nothing`) says to set the range by hand.
3. **Plan** (`simulate.ts`): every step's `plan(app)` runs in memory on the app as the steps before
   it leave it, so step 2 reads step 1's edits; nothing is written between steps. After a step's
   own changes the runner moves the app to the step's `to`: its package takes `to.version` in the
   section and range style the former one was in, and the former one goes (unless the step adds it itself, to keep
   it). A step whose `from.package` is a list - a family released at one version, `to.package` among
   them, as `gild-ui-0.2.0` - moves in place: the runner sets `to.package` and the app's own package
   where the app lists them, the step the rest of the family, and the app is on its own package
   after it, so an app of only `@gild-ui/vue` is moved, and a second run finds it there. The files a step is given are the app's own (`listAppFiles`, `detect/ignore.ts`): none in a
   folder of build output or dependencies, and none that a `.gitignore` ignores, read up to the root
   of the app's repository with no git command. The output (`formatMigration.ts`) is
   grouped by step: dependencies, creations and edits as diffs, and the report items to decide.
4. **Apply** (`migrate.ts`): no write without a yes, or `--yes`; no terminal and no `--yes` is a
   preview; `--dry-run` writes nothing. Then the steps' plans in order with `applyPlans`, the app's
   formatter on the changed files, one install at the end, and the report items again as a
   checklist, then each step's `followUp` line (what to check once the app runs, which no line
   shows). **It runs no git, and no command but the formatter and the install**: a studio runs the
   bin in a container with no git directory, and commits the result itself. The detection reads
   `node_modules` from disk, and nothing fetches.
5. **Format** (`formatter.ts`): a step edits ranges and adds lines in its own layout, so the app's
   own formatter lays out exactly the files the run changed (`changedFiles`), before the install.
   `findFormatter` reads the app's folder, then each folder above it up to the root of its repository
   (a workspace keeps the formatter at its root): a config file of oxfmt or prettier, then a
   dependency, then a script that runs one. `createFormatCommand` runs it through the app's package
   manager, which installs nothing (`pnpm exec`, `npm exec --no`, `yarn run`, `bun run`). A formatter
   that fails, or does not start (a path the Windows command line cannot pass), leaves the files as
   written and does not change the status or the exit code: the closing lines list the files to
   format, as they do when no formatter is found.

**From a script (`--json`).** `runMigrate` builds one `MigrationReport` (`migrate.ts`) for every
run, and `--json` prints it as the only thing on stdout (the text a person reads is dropped, the
install's output is captured, and nothing is asked: without `--yes` it is a preview):

```json
{
  "from": { "package": "@soroush.tech/design-system", "version": "2.9.0" },
  "to": { "package": "@gild-ui/react", "version": "0.1.0" },
  "status": "planned",
  "steps": [
    {
      "id": "gild-ui-0.1.0",
      "summary": "imports move to @gild-ui/*, ...",
      "followUp": "Then run your type check and look at the screens: ...",
      "dependencies": [
        { "name": "@gild-ui/react", "to": "^0.1.0", "action": "add" },
        { "name": "@soroush.tech/design-system", "from": "^2.9.0", "action": "remove" }
      ],
      "files": [
        { "path": "src/App.tsx", "action": "edit" },
        { "path": "src/theme/sheet.ts", "action": "create" }
      ],
      "items": [
        { "file": "src/App.tsx", "line": 12, "message": "[STY-007] ...", "code": "STY-007" }
      ]
    }
  ],
  "changedFiles": ["package.json", "src/App.tsx", "src/theme/sheet.ts"],
  "installed": false,
  "lockfileChanged": false,
  "formatter": null
}
```

`status` is `planned` (`--dry-run`, or no terminal and no `--yes`, or `--json` and no `--yes`),
`nothing` (already on the target), `refused` (no `package.json`, no version found, no chain: the
reason is `error.message`, `error.step` is the step's id when a step asked for what it may not and
`null` otherwise; `from` and `to` are `null` when not known), `rolledBack` (a write failed and
every change was taken back: `error.step` is the step whose write failed) or `applied`. An
`applied` run with an `error` did not finish cleanly: the files are written, and either the
install failed (`error.step` is `install`, `installed` is `false`) or a failed write could not
be taken back in full. `lockfileChanged` compares the app folder's lockfile (pnpm, npm, yarn,
bun) before and after the install by content. `formatter` is `{ name, formatted }` of the formatter
that ran on the changed files, or `null` when none ran. A dependency's `action` is `add`, `remove` or
`change` (`from`, `to` are the ranges); `items[].code` is the `code` of the step's `report`
change, an inventory id (`STY-007`) or the id of a check (`IMP-SPLIT`), stable per
kind; `line` is 1-based, in the file as migrate leaves it. The exit code follows the report: `0` applied with nothing left for a
person, `2` applied with items left, `3` nothing to migrate, `1` refused, rolled back, or applied
with an `error`; `--dry-run` and previews (`planned`) exit as the run that applies the plan would,
as its items are the same: `0` with nothing left for a person, `2` with items left, and `3` when
there is nothing to do. A wrong command line is `1`.

A step is `src/migrate/steps/<id>/index.ts` exporting a `MigrationStep` (`step.ts`):
`{ id, from: { package, range }, to: { package, version }, summary, followUp?, plan(app) => Change[] }`.
`range` is a version with `x` (`2.x`, `0.1.x`); `package` is one package, or the list of a family
(see Plan above). `plan` only reads `app` (`packageJson`,
`readFile`, `listFiles`) and answers with `Change`s: `create`, `edit` (the whole new text),
`dependency` (`add`, `update`, `remove`; package.json is changed only this way) and `report` (a
file and line that need a person, with a `code`: the stable id of its kind, which `--json` prints). To add one: write the folder (with `fixtures/before` and
`fixtures/after`), import it in `steps/index.ts`, and test it on the fixtures' app. The runner's
own tests use two steps of a fake package, `src/migrate/testSteps.ts`, never in the registry.

**Every range is written in the app's style** (#333): `rangeFor(app, name, version, like?)` of
`versions.ts`, which the runner and every step use, keeps the prefix of the range the app lists `name`
at - or `like`, the package it takes the place of - so an exact version stays exact, `~` stays `~` and
`^` stays `^`; a package the app does not list, or lists at a range of another form (`latest`,
`workspace:*`), takes what the app's `.npmrc` gives a new package (`readNpmrcPrefix`: `save-exact=true`
exact, `save-prefix`, else `^`). A prerelease is written exactly. A step never writes `^${VERSION}`
itself.

**The first step, `gild-ui-0.1.0` (#176),** is the model of a large one: `steps/gild-ui-0.1.0/README.md`
says what it edits and reports. It reads each file with `@babel/parser` (a development dependency
that `tsdown` bundles, so the command line has none to install) and edits ranges of the original
text; its report messages (each item's `message`, for a person) and its import map are `inventory/inventory.json` and `imports.json`, so
they cannot drift; its fixtures (`fixtures/<name>/before`, `after`, `reports.json`) are apps of the
earlier version, excluded from lint, format, the type check and the coverage of this package, and
`pnpm test:types` type-checks the `after` of two of them against the built packages. The names of the
previous engine's packages live in that step's `data.ts` and its fixtures, nowhere else.

**Each later step is its folder's `README.md`:** `gild-ui-0.2.0` moves the family in place and
reports each `TransferList`; `gild-ui-0.3.0` moves the family in place and the MCP server to
`@gild-ui/mcp` and its new address, editing `.mcp.json`, `.cursor/mcp.json` and `.vscode/mcp.json`
(read by path: `listAppFiles` lists no hidden file) as JSON ranges, and the command line to
`@gild-ui/cli` (`cli.ts`), the themes' lengths and skeletons; `gild-ui-0.4.0` moves the family
and `@gild-ui/cli` in place, with the theme and component changes of 0.4; `gild-ui-0.5.0` moves the
family, `@gild-ui/mcp` and `@gild-ui/cli` in place, and grows as 0.5 lands.

**The rule (#177):** a breaking release of the Gild UI family ships a `migrate` step that
targets it, so an app on any earlier version reaches the latest by running the steps in order.

## The rules each change keeps

Each has a test: nothing is written before a yes; the command line runs no git (`--force` of
`init` and `--no-git` of `create` are accepted and do nothing, for scripts of 0.2.0); a
new or empty folder only, taken away on a failure (`create`); no file is overwritten; an edit is made only to the standard shape and read back; a failed write is undone;
the install runs last, with the app's own package manager and no scripts; `migrate` runs the app's
own formatter, found and never installed, on the files it changed and on no other; no network but the
install, and the registry read of `--tag`; no path outside the app, and no symbolic link.

## Tests

- `pnpm test:coverage`: unit tests in Node, 100% coverage.
- `pnpm test:types`: builds Gild UI, then typechecks `type-tests/init`, the strictest app
  `init` writes into, `type-tests/init-hybrid`, the files it writes in an app of the web and React
  Native, `type-tests/init-next`, what it leaves in the app `create-next-app` writes, and
  `type-tests/create-vike`, the TypeScript app the Vike starter writes, sample data pages included,
  under its own `tsconfig.json` (and each other starter's fixtures the same way). `src/fixture.test.ts` and `src/create/vike/vike.test.ts` keep
  them equal to what the commands write; after a template change, update them with `vitest run -u`.
- `pnpm smoke:create [--lang ts|js] [--pm npm|pnpm] [--framework <name>] [--sample-data]`, from the
  repo's root: packs Gild UI and the packages it depends on (and `@gild-ui/next` for Next.js),
  creates an app on them with the built cli, typechecks, builds and serves it, and checks its
  prerendered pages and their HTML for the styles. `--init` runs `init` on a copy of
  `fixtures/next-app` instead (`--framework vike`: `fixtures/vike-react-app`; `--framework
  react-router`: `fixtures/react-router-app`), installs the packed packages, runs `init` again to see
  it change nothing, adds a `Button` to the home page (but in Next.js), typechecks, builds and serves
  the app, and checks the head of its server HTML for the base styles, the theme script and the
  Button's styles. With `--add <name>` after `--init`, it runs `add <name> --yes` on the app init set
  up, then again, which must change nothing, before it builds. In a React Router app a page styles as
  its module loads (#339): a `create` row adds a test that imports `src/main` as `index.html` does,
  which throws if the engine is configured after the pages run, and the `--init` row checks the home
  page's element in the server HTML. CI's `create-smoke` job runs a row per starter and rendering, the Next.js starter in
  TypeScript with npm and in JavaScript with pnpm in a workspace, and `--init` for each of the three,
  and once more for React Router with `--add tanstack-query`: each a full build and its own server, as an app runs them.
  For Vue, one `create` row (TypeScript, the Vue libraries, sample data) and one `--init` row with an
  `--add` per framework: `vike-vue` (`--add pinia`), `vue-router` (`--add tanstack-query`) and
  `astro-vue` (`--add pinia`, after the script adds a part of Gild UI to the page) and `nuxt`
  (`--render ssr`, and `--init --add tanstack-query`, after the script adds a Button to `app.vue`). A
  Vue app's server writes one `<style data-style>` element, which the rows check for the base styles
  and a component's.
