# Command line

`@gild-ui/cli` is the command line of [Gild UI](https://gild-ui.soroush.design). It has
four commands: `create` starts a new app on Gild UI - a working boilerplate with the theme, the
providers and a few pages in place - `init` sets Gild UI up in an existing React app, a Next.js app
of the App Router among them, or a Vue app, `add` adds a library to an app already on Gild UI, and
`migrate` moves an app to the latest version.

```sh
npx @gild-ui/cli create my-app
npx @gild-ui/cli init
npx @gild-ui/cli add tanstack-query
npx @gild-ui/cli migrate
```

Each shows every change first, and writes nothing until you say yes. `--help` after a command
lists its options. In PowerShell, quote the package name, since `@` starts a splat there:
`npx '@gild-ui/cli' create my-app`.

The command line is released with Gild UI, at its version: `@gild-ui/cli` 0.5.0 is the one of Gild
UI 0.5.0, and `npx @gild-ui/cli` runs the latest. Up to 0.3.2 it was published as
`@soroush.design/cli`, with versions of its own; its bin, `soroush-design`, is the same, so a script
that calls the bin keeps working, and `migrate` moves an app's own dependency on it.

## Start a new app: `create`

```sh
npx @gild-ui/cli create my-app
```

It makes the app in a new folder, `my-app`, or in an empty one, and never writes in a folder that
holds anything. The folder keeps the name as you typed it, and the package name is its lowercase
form: `testApp` is the package `test-app`.

It asks for what you did not give it. You type the name and the title; the rest you pick with the
arrow keys:

1. The UI: React (recommended) or Vue - the components the app is written in, `@gild-ui/react` or
   `@gild-ui/vue`. The next questions offer that UI's frameworks and libraries.
2. The language: TypeScript (recommended) or JavaScript.
3. The package manager: npm, pnpm, yarn or bun, starting on the one you ran it with (`npx`,
   `pnpm dlx`, `yarn dlx`, `bunx`). One you pick must be installed.
4. The repository: a workspace (recommended) or the app alone - see below.
5. The rendering: isomorphic, SSR, SSG or SPA - see below.
6. The framework, of the ones that render as picked - see below. In React: Vike (recommended),
   Astro or Next.js; an SPA is React Router's, so it asks nothing. In Vue: Vike + Vue
   (recommended), Astro + Vue or Nuxt; an SPA is Vue Router's.
7. The libraries, by job - see below: one for data fetching, one for state management (each, or
   none), then the rest, toggled with space. An SSG app and a Next.js app are offered none.
8. The default color scheme: light or dark.
9. Whether to add the sample data pages.

Then it shows every choice, one a line - the ones you picked and the defaults - then every file
and the install, and writes nothing before a yes. It installs with no scripts, and runs no git:
committing the new app is yours. When a write or the install fails,
it takes the new app away. Ctrl+C at a question stops it with nothing written.

| Option               | What it does                                                                                               |
| -------------------- | ---------------------------------------------------------------------------------------------------------- |
| `-y`, `--yes`        | Create without asking: TypeScript, a workspace, isomorphic, light                                          |
| `--dry-run`          | Show the files and exit                                                                                    |
| `--title <text>`     | What the app's pages call it: the name when not given                                                      |
| `--framework <name>` | `vike` (the default), `astro`, `react-router`, `next`; Vue: `vike-vue`, `vue-router`, `astro-vue`, `nuxt`  |
| `--ui <name>`        | `react` (the default) or `vue`: with no `--framework`, the frameworks of that UI (`vike-vue` with `--yes`) |
| `--ts`, `--js`       | TypeScript (the default) or JavaScript                                                                     |
| `--pm <name>`        | `npm`, `pnpm`, `yarn` or `bun`: the one that ran it, if not given                                          |
| `--layout <name>`    | `workspace` (the default) or `standalone`                                                                  |
| `--render <name>`    | `isomorphic` (the default), `ssr`, `spa` or `ssg`                                                          |
| `--with <names>`     | The libraries, by comma: `--with tanstack-query,msw,zustand`                                               |
| `--scheme <name>`    | The default color scheme: `light` or `dark`                                                                |
| `--sample-data`      | Add the sample data pages                                                                                  |
| `--tag <tag>`        | The Gild UI version: `alpha`, `rc` or a version - see below                                                |
| `--no-git`           | No effect: `create` runs no git (kept for older scripts)                                                   |
| `-h`, `--help`       | Show the options of `create`                                                                               |

### A prerelease: `--tag`

Without it, the app gets the Gild UI the command line was released next to, as `^0.1.0`. To try a
prerelease, give `--tag` an npm tag, `alpha` or `rc`, and `create` reads the version that tag points
at from the npm registry; or give it a version, `--tag 0.1.0-alpha.5`, which it checks is on npm.
Every Gild UI package of the app gets that version, the choices show it, and a prerelease is written
exactly (`"@gild-ui/react": "0.1.0-alpha.4"`), since `^0.1.0` admits none; a stable version keeps
the caret. A tag npm does not have, a version that is not on npm, or a registry it cannot reach
stops it before it asks anything, with nothing written. `init` takes `--tag` the same way.

### Repository

- **Workspace** (the default): the app is `apps/web` of a workspace, with room for more apps
  beside it and for back-end services in `services/`. The root's `package.json` lists the
  workspaces (pnpm's are in `pnpm-workspace.yaml`), and its `dev`, `build` and `preview` scripts
  run the app's with your package manager's own workspace command. The app's package is named after
  the workspace's: `testApp` holds `@test-app/web`. It installs once, at the root.
- **Standalone**: the app alone, at the folder's root.

```
testApp/
  package.json
  apps/web/      the app
  services/      empty, for your services
```

### Rendering

- **Isomorphic** (the default): every page is prerendered to HTML at build time, with the styles
  it uses, so it is drawn styled before any script runs. Then the app takes over in the browser
  and moves between pages without a reload.
- **SSR**: every page is rendered to HTML on a server, on each request, with its styles - its data
  read as it is asked for. Then the app takes over in the browser, as in an isomorphic app. The
  build writes a Node server, which `npm start` runs on `PORT`: Vike's own server
  (`node dist/server/index.mjs`, port 3000 by default) or Astro's Node adapter, standalone
  (`node dist/server/entry.mjs`, `HOST` and `PORT`, port 4321 by default).
- **SPA**: a React Router or a Vue Router app. The build is one empty HTML shell, and the browser renders every
  page in it, with its styles, and moves between them without a reload.
- **SSG**: every page is prerendered to HTML with its styles, and ships no JavaScript: a link loads
  the next page. It has no light and dark switch, since that needs JavaScript.

Isomorphic, SPA and SSG build to static files that any static host serves - an SPA's, once the host
answers every path with `index.html`; SSR needs a Node host. Vike renders isomorphic, SSR or
SSG, Astro SSR (its default) or SSG, React Router an SPA, and Next.js isomorphic; in Vue, Vike + Vue
renders isomorphic or SSR, Astro + Vue SSR or SSG, Nuxt SSR, and Vue Router an SPA: its pages are
prerendered at build time, and `next start` serves them, on a Node host. Astro has no isomorphic rendering:
its pages render on the server or at build time only, so moving between them always fetches the
next page's HTML. For pages that render in the browser after the first, pick Vike.

### Framework

- **Vike** (the default): React pages, rendered as you pick - see the Vike app below.
- **Astro**: HTML pages whose React parts are islands - see the Astro app below.
- **React Router**: a single-page app, in React Router's data mode on Vite - see the React Router
  app below.
- **Next.js** (`next`): the App Router, its pages server components - see the Next.js app below.

A Vue app (`--ui vue`, `@gild-ui/vue`):

- **Vike + Vue** (`vike-vue`, the default of Vue): Vue pages rendered by vike-vue - see the Vike +
  Vue app below.
- **Vue Router** (`vue-router`): a single-page app on Vite - see the Vue Router app below.
- **Astro + Vue** (`astro-vue`): HTML pages whose parts are Vue components - see the Astro + Vue app
  below.
- **Nuxt** (`nuxt`): Vue pages rendered on a server, with Gild UI's Nuxt module - see the Nuxt app
  below.

A `--framework` names its UI, and refuses a `--ui` of the other one.

### Libraries

The libraries are asked by job, as each app takes one library per job:

| Question         | React                                       | Vue                               |
| ---------------- | ------------------------------------------- | --------------------------------- |
| Data fetching    | None, TanStack Query or SWR                 | None or TanStack Query            |
| State management | None, zustand, Jotai or Redux Toolkit       | None or Pinia                     |
| More             | msw, React Hook Form + Zod: either, or both | msw, VeeValidate: either, or both |

`--with` takes the same names, by comma, and refuses two of one job, and a library of the other UI
(`pinia` in a React app, `zustand` in a Vue one). `tanstack-query` and `msw` are one name in both
UIs: in a Vue app, TanStack Query is `@tanstack/vue-query`. The Next.js app takes no
library yet, and refuses `--with`. Each library comes
installed, wired in, and with an example of its use - and each choice shows in the app:

- **A counter** on the home page, in any app with JavaScript in the browser: its count lives in
  the component's own state, or in the state library picked.
- **TanStack Query** (`tanstack-query`): the query client lives in the layout. The home page's
  `Greeting` reads `src/data/api` with a query, and the form, if there is one, sends its values
  with a mutation. With the sample data pages, each page starts on its build-time data, then its
  query fetches it again in the browser and keeps it in the cache; in a React Router app, the
  items pages read them with queries alone.
- **SWR** (`swr`): the same examples, with `useSWR` and `useSWRMutation`.
- **msw** (`msw`): a mock API in the browser. `src/mocks/handlers` answers each call
  `src/data/api` makes - the greeting, the form's values, the sample items - while `VITE_MSW` in
  `.env` is true, in development and in the build. Set it to false once your own API answers.
  With no data library, the greeting is read with `fetch`.
- **zustand** (`zustand`), **Jotai** (`jotai`) or **Redux Toolkit** (`redux-toolkit`): the color
  scheme and the count move into stores or atoms any component can read - `src/state/scheme` and
  `src/state/counter`, or with Redux Toolkit two slices of `src/state/store`, whose provider wraps
  every page - in `PageShell` in a Vike app, in `src/main` in a React Router one.
- **React Hook Form + Zod** (`react-hook-form`): a `/form` page, linked from the header, whose two
  fields - Gild UI's `TextInput` - a Zod schema checks. Once they pass, it sends them
  through the data library, or to `src/data/api` with msw alone, and shows what came back.

In a Vue app, the same examples, the Vue way:

- **TanStack Query** (`tanstack-query`): `@tanstack/vue-query`, its client a plugin of
  `src/theme/plugins` (see below); the greeting reads `src/data/api` with `useQuery`, and in a
  Vike + Vue app the items pages start on their `+data`, then query it.
- **msw** (`msw`): as in React; a Vike + Vue app starts it in `+onBeforeRenderClient`, a Vue Router
  one in `src/main` before it mounts, and an Astro one's `src/data/api` waits for it (`PUBLIC_MSW`).
- **Pinia** (`pinia`): the count in a store, `src/state/counter`; the store is a plugin of
  `src/theme/plugins`.
- **VeeValidate** (`vee-validate`): a `/form` page, linked from the header, whose two fields
  VeeValidate checks with functions of its own; once they pass, it sends them through the data
  library, or to `src/data/api` with msw alone, and shows what came back.

Every Vue app has `src/theme/plugins`, `installPlugins(app)`: the module that installs the app's Vue
plugins on each Vue app it creates (on a server, one for each page), which each framework calls
where it creates the app. A library's plugin goes there, `app.use(...)` above `return app` - `add`
writes it the same way.

Every app has its tests, whatever it is asked: **Vitest + Testing Library** on jsdom (in Vue,
**Vitest + Vue Test Utils**), and
`npm run test`, which checks the home page's title and its counter. With msw, msw's Node server
(`src/mocks/server`) answers the tests' requests, as the worker answers the app's in the browser,
and a test checks the greeting it gives.

### The Vike app

- `src/pages/` holds the pages - a home page, a second page and a 404 page - built from the design
  system's components and theme tokens only.
- `src/pages/+Layout` is the frame every page renders in. It renders `<Providers>` and
  `src/components/Header`, an app bar that sticks to the top: the title, the links, and the light
  and dark switch (`src/components/SchemeSwitch`). On a phone, the links take a row of their own.
- `src/theme/themes` holds a `light` and a `dark` theme, as `init` writes them: make them your own.
- `src/pages/+onRenderHtml` and `+onRenderClient` render the pages with Gild UI's
  style cache. There is no renderer package to install.
- `npm run dev` starts it, `npm run build` builds it, and `npm run preview` serves the build.

With sample data pages, it also shows how data gets onto a page, with no data library:

- `src/data/items` holds six sample items.
- `/items` lists them, and `/items/<id>` shows one. Each page's `+data` reads the items at build
  time, and the build prerenders one page per item. Moving between them in the browser loads only
  their data, with no reload.
- A page reads its data with `useData()`, from `src/pages/usePageContext`. Make the `+data` hooks
  fetch your own data, and remove `src/data/items`.

### The Astro app

- `src/pages/` holds the pages, an `.astro` file per route: each renders a React component of
  `src/components/` - a home page, a second page and a 404 page - in `src/layouts/Layout.astro`.
- Each React part of a page is an island, a React root of its own, so no context crosses from one
  to another:
  - each island is exported inside `withIsland` (`src/theme/Island`), which renders it inside
    the theme, and the query client and the Redux store when the app has them;
  - the header, an app bar that sticks to the top, renders `<Providers>`, which draws the base
    styles once a page, and holds the light and dark switch (`src/components/SchemeSwitch`);
  - the islands share the scheme through `src/theme/scheme`.
- SSR (the default), the server renders each page on each request, and the islands hydrate in
  the browser. Astro's client router moves between pages with no reload: it fetches the next
  page's HTML and swaps it in, keeping the header, the scheme and the state. The layout keeps the
  Gild UI's styles as it does. `npm start` runs the server, on any Node host.
- SSG, the React parts render at build time only, and a page ships no JavaScript.
- With sample data pages, `/items` and `/items/<id>` read `src/data/items`: on each request
  with SSR, or at build time with SSG, with one page written per item.
- The home page's counter and greeting are islands of their own, which render in the browser
  only (`client:only`): what they show is in memory - a count in the state library, a greeting in
  the query cache - not in the HTML, so moving back to the page cannot hydrate on a stale copy.
- The libraries work as in the Vike app, island by island: in the browser, every island shares one
  query client and one store, and the scheme stays in `src/theme/scheme`. With msw, the mock
  API's switch is `PUBLIC_MSW` in `.env`, as Astro hands the browser only `PUBLIC_` variables,
  and each request waits for it to start. The form is an island on its own `/form` page.

### The React Router app

- `src/routes` lists the pages by path, each inside `src/pages/Layout`, which renders
  `<Providers>` and `src/components/Header` - an app bar with the title, the links, and the light
  and dark switch - and draws the page in its `<Outlet />`. A path
  with no page, and a page that fails, show `src/pages/ErrorPage` in the layout.
- `src/main` imports `src/theme/setup` before any other module, which configures the engine as it
  loads, then creates the router with `createBrowserRouter` and renders it in `index.html`'s
  `#root`. With msw, it starts the mock API first.
- `src/components/RouterLink` is Gild UI's `Link` for a page of the app: a click moves
  to it with no reload, and a click that opens a new tab still does.
- With sample data pages, `/items` and `/items/<id>` read `src/data/items` in their route's
  `loader`, which the router runs before it shows the page - an unknown id shows the error page.
  With a data library, they read `src/data/api` with queries instead.
- `npm run dev` starts it, `npm run build` writes it to `dist/`, and `npm run preview` serves the
  build. A host serves `dist/` once it answers every path with `index.html`.

The switch does not remember the scheme across a reload, and the theme's fonts are not loaded: see
the [fonts guide](https://gild-ui.soroush.design/react/installation/#fonts).

### The Next.js app

- `src/app/` holds the pages of the App Router - a home page, a second page and a 404 page
  (`not-found`) - each a server component, prerendered at build time with its styles in the HTML.
  The interactive parts (the counter, the switch, the links) are client components they render.
- `src/app/layout` is the root layout, a server component: `ThemeScript` in its head puts the
  stored scheme on `<html>` before the first paint, and its body renders `StyleRegistry` of
  [`@gild-ui/next`](https://gild-ui.soroush.design/react/next/), which writes the styles of each page
  with its HTML, then `<Providers>`, the header and the page.
- `src/theme/themes`, `setup` and `Providers` are the ones `init` writes; `Providers` is a client
  component, since the themes hold functions, which cannot cross from the server.
- `src/theme/setup` configures the engine as it loads, and runs in each place Next.js runs the app:
  `src/instrumentation` calls `setup()` in `register()` (the server), and `src/instrumentation-client`
  (the browser) and the root layout import it before any other module, since `next build` prerenders
  the pages without `register()`.
- `src/components/Header` is the app bar, with the light and dark switch
  (`src/components/SchemeSwitch`, `useSwitchTheme`), and `src/components/RouterLink` is Gild UI's
  `Link` moving to a page with no reload.
- With sample data pages, `/items` and `/items/<id>` read `src/data/items` at build time;
  `generateStaticParams` lists one page per item, and an unknown id is the 404 page.
- `npm run dev` starts it, `npm run build` builds it, and `npm start` runs the server the build
  wrote; `npm run typecheck` runs `next typegen` first, for the types of the routes.
- Next.js needs no option for Gild UI: its `next.config` is empty, and `create` writes no
  `AGENTS.md` (`next dev` adds its own unless `agentRules` is `false`).

### The Vike + Vue app

- `src/pages/` holds the pages - a home page, a second page and a 404 page (`_error`) - each a
  `+Page.vue`, rendered by [vike-vue](https://vike.dev/vike-vue): prerendered at build time
  (isomorphic) or on a server on each request (SSR, `server: true`, `npm start`).
- `src/pages/+Layout.vue` renders every page inside `src/theme/Providers.vue` (`ThemeProvider` with
  every theme, and the page's base styles with `Global`), with the header and its light and dark
  switch.
- `src/pages/+headHtmlEnd` puts the theme script and the styles the page used at the end of its head:
  `extractPageStyles(getStyleCache(), html, { context })` of `@gild-ui/vue/engine`, from the HTML vike-vue
  rendered and the context it rendered it with.
- `src/pages/+onCreateGlobalContext` runs `src/theme/setup`, and `src/pages/+onCreateApp` installs
  the plugins of `src/theme/plugins` on each Vue app vike-vue creates.
- With sample data pages, `/items` and `/items/<id>` read `src/data/items` in their `+data` (vike-vue
  takes an object, so the list is `{ items }`).
- `npm run typecheck` runs vue-tsc, on TypeScript 6: vue-tsc reads TypeScript's own API, which
  TypeScript 7 has not.

### The Vue Router app

- `src/main` imports `src/theme/setup` before any other module, then mounts `src/App.vue` with the
  plugins of `src/theme/plugins` and the router of `src/router` (`createWebHistory`); a path with no
  page shows `src/pages/NotFound.vue`.
- `src/App.vue` renders every page inside `src/theme/Providers.vue`, with the header, and
  `src/components/RouterLink.vue` is Gild UI's `Link` moving to a page with no reload.
- The build is one HTML shell, `<div id="app">`, and the browser renders every page: there is no
  server HTML for a theme script, so the provider applies the stored theme as it mounts.
- With sample data pages, `/items` and `/items/<id>` read `src/data/items`, or `src/data/api` with
  TanStack Query; an unknown id shows the not-found page.

### The Astro + Vue app

- `src/pages/` holds `.astro` pages, each rendering a Vue component of `src/components/` in
  `src/layouts/Layout.astro`. Each Vue part of a page is a Vue app of its own, so each renders
  inside `src/theme/Providers.vue`; the header and the home page are islands (`client:load`) when
  SSR, and HTML only when SSG.
- A Vue server render writes no style element, so `src/middleware` puts the styles each page uses
  in its head with `extractPageStyles`, on the server for each request and at build time for each
  prerendered page.
- The integration in `astro.config.mjs` runs `src/theme/setup` on the server and in the browser, and
  `src/vueApp`, the `appEntrypoint` of `@astrojs/vue`, installs the plugins of `src/theme/plugins` on
  each Vue app.
- `npm run typecheck` runs `astro check` and vue-tsc, both on TypeScript 6.

### The Nuxt app

- `app/pages/` holds the pages - a home page and a second page, a file each - and `app/error.vue`
  the page of a path with no page. Every page is rendered on a server on each request (SSR, the
  only rendering Nuxt is offered in), then the app moves between them with no reload; `npm start`
  runs the server the build writes (`node .output/server/index.mjs`, port 3000 by default).
- `nuxt.config.ts` adds Gild UI's module, [`@gild-ui/nuxt`](https://gild-ui.soroush.design/vue/nuxt/),
  with `gild: { setup, themeScript }`: it runs `app/theme/setup` on the server and in the browser
  before anything renders, puts the styles each page uses in its head, and writes the theme script.
  The setup gives the engine `themeCookie()` of `@gild-ui/nuxt/cookie`, so the server renders the theme
  the visitor chose.
- `app/app.vue` renders every page inside `app/theme/Providers.vue`, with the header and its light
  and dark switch; `app/components/RouterLink.vue` is Gild UI's `Link` rendered as Nuxt's `NuxtLink`.
- `app/plugins/gild` installs the plugins of `app/theme/plugins` on each Vue app Nuxt creates.
- With sample data pages, `/items` and `/items/<id>` read `app/data/items` as they render (with
  TanStack Query, its first data, then `app/data/api` in the browser); an unknown id is the 404 page.
- With msw, `app/plugins/msw.client` starts the mock API in the browser, and `npm run dev` and
  `npm run build` copy its worker into `public/` first (`msw init public --no-save`), which Nuxt
  serves from the root of the site.
- `npm run typecheck` runs `nuxt prepare`, then vue-tsc on TypeScript 6.

## Set up an existing app: `init`

Run it in your app's folder, or in a workspace's root that holds one app:

```sh
npx @gild-ui/cli init
```

It installs `@gild-ui/react`, the version the command line was released next to (or the one
`--tag` names, as for `create`), and checks your React against its range. In a Vue app (`vue` in its
dependencies, and no `react`) it installs `@gild-ui/vue` instead, and checks your Vue against its
range: see A Vue app below.

| Option            | What it does                                             |
| ----------------- | -------------------------------------------------------- |
| `-y`, `--yes`     | Apply without asking                                     |
| `--dry-run`       | Show the changes and exit                                |
| `--force`         | No effect: `init` checks no git (kept for older scripts) |
| `--scheme <name>` | The default color scheme: `light` or `dark`              |
| `--tag <tag>`     | The Gild UI version: `alpha`, `rc` or a version          |
| `-h`, `--help`    | Show the options of `init`                               |

### What `init` does

In a client-rendered React app, whatever builds it (Vite, webpack, Rspack, Parcel, Create React
App), in TypeScript or JavaScript:

- It writes `src/theme/themes` (a `light` and a `dark` theme, `createTheme(lightTheme, {})` and
  `createTheme(darkTheme, {})`, neutral until you set your brand in them), `src/theme/Providers` (`ThemeProvider` with the base page styles) and
  `src/theme/setup`, whose `setup()` configures the engine once with the theme the app starts in; the
  module calls it as it loads.
- It wraps what your root renders in `<Providers>`, and imports `src/theme/setup` in it before any
  other import, so the engine is configured before any module of the app runs: a module that styles
  as it loads (`StyleSheet.create` at its top) finds it set up.
- It installs `@gild-ui/react` with your own package manager.

It is careful with your app:

- It shows every change first - the files, each edit as a diff, the install - and writes nothing
  before a yes.
- It runs no git: committing is yours.
- It never overwrites a file, and edits the root only when it has the standard shape: one
  `createRoot(...).render(` or `ReactDOM.render(` call. Otherwise it prints the lines to add.
- When a write fails, it takes back every change it made. The install runs last, with no scripts.
- A second run finds its own files and changes nothing, and an app that already has
  `@gild-ui/react` gets no install. An app an earlier `init` set up, whose `setup` module only
  exports `setup()` and whose entries call it below their imports, is left as it is, with a note on
  moving to the form it writes now: `setup()` at the end of the module, and its import first in each
  entry.
- A `package.json` whose `"sideEffects"` is `false`, or a list that does not name the setup module,
  would let a bundler drop the import that runs it: `init` says so, and leaves `package.json` to you.
- It checks your React against Gild UI's peer range, and never upgrades React.
- It reaches no network but the install, and with `--tag` the npm registry, to read the version.

A Next.js app, a Vike app and a React Router app in framework mode are set up in their own entries,
below. Gatsby, Remix and Astro apps are refused, with a pointer to the
[setup guide](https://gild-ui.soroush.design/react/installation/).

| Framework                    | Versions `init` sets up                     |
| ---------------------------- | ------------------------------------------- |
| React                        | Gild UI's peer range (`^19.2.8`)            |
| Next.js, the App Router      | `@gild-ui/next`'s range (`^16.3.3`)         |
| Vike                         | 0.4.229 or later (`+onCreateGlobalContext`) |
| vike-react                   | 0.6.11 or later (`+headHtmlEnd`)            |
| React Router, framework mode | `@react-router/dev` 7.0.0 or later          |
| Vue                          | `@gild-ui/vue`'s peer range (`^3.5.0`)      |
| vike-vue                     | 0.9.5 or later (`+headHtmlEnd`)             |
| Nuxt                         | `@gild-ui/nuxt`'s range (`^4.7.1`)          |

Below those it stops and changes nothing; it never upgrades a framework. A version it cannot read,
such as a tag or `*`, is taken for a recent one.

### A Next.js app

An app with `next` in its dependencies and an `app` folder (or `src/app`), the App Router, is set up
with the registry of the App Router, [`@gild-ui/next`](https://gild-ui.soroush.design/react/next/),
too. It checks your Next.js against that package's range (`^16.3.3`) and never upgrades it; an app
of the Pages Router alone is refused, with a pointer to the guide.

- It writes `src/theme/` (`theme/` in an app with no `src`): `themes` and `setup`, as for React, and
  `Providers`, a client component (`'use client'`).
- It calls `setup()` in `instrumentation.ts` (in `register()`, which it adds to a file that has
  none of its own shape only as lines to add), imports the setup module in `instrumentation-client.ts`,
  creating either when the app has none, and imports it before any other import of the root layout,
  since `next build` never calls `register()`.
- In the root layout it puts `ThemeScript` in `<head>` (adding one when there is none), adds
  `suppressHydrationWarning` to `<html>`, and wraps what `<body>` holds in
  `<StyleRegistry><Providers>...</Providers></StyleRegistry>`, each only when missing. A layout that
  is not the standard shape - one `<html>`, one `<body>` that holds the page - is left as it is,
  with the lines to add.
- It installs `@gild-ui/react`, `@gild-ui/core` and `@gild-ui/next`, or only what the app lacks.
- It leaves `next.config` alone: the published packages need no `transpilePackages`. An app whose
  `proxy`, `middleware` or `next.config` sets a Content-Security-Policy is told how to pass the
  nonce on (`setNonceSource` and `ThemeScript`'s `nonce`); `init` adds no policy of its own.

### A Vike app

An app with `vike` in its dependencies renders its pages on the server or at build time, so the
styles a page uses go into the head of its HTML, and the browser hydrates the page with the same
style cache.

- It writes `src/theme/` (`theme/` in an app with no `src`): `themes`, `Providers` and `setup`, as
  for React.
- It calls `setup()` in `+onCreateGlobalContext`, which Vike runs once on the server and once in the
  browser: it adds the call to the one the app has, or writes one next to the global `+config`.
- With [vike-react](https://vike.dev/vike-react), next to the `+config` that extends
  `vike-react/config` it writes `+Wrapper` - every page inside Gild UI's style cache and
  `<Providers>` - and `+headHtmlEnd`, which puts `ThemeScript` and the styles the page used at the
  end of its head. A `+Wrapper` or `+headHtmlEnd` the app has there already is left as it is, with
  the lines to add. A page vike-react streams (`stream`) has no HTML to collect the styles from: it
  says so, and the page is drawn unstyled until it hydrates.
- An app that renders with hooks of its own (`+onRenderHtml`, `+onRenderClient`) keeps them as they
  are: it prints the lines to add - the page inside the style cache and `<Providers>` in both hooks,
  and `styleServer` of `@gild-ui/react/server` with `ThemeScript` in the head.
- It installs `@gild-ui/react` and `@gild-ui/core`.

### A React Router app (framework mode)

An app with `@react-router/dev` in its dependencies renders the whole document in its root route,
`app/root.tsx`. React puts the styles there in the head of the server HTML, streaming included, so
the server entry is left as it is, and `init` edits the root route only:

- It writes `app/theme/`: `themes`, `Providers` and `setup`, as for React.
- In `app/root.tsx` it imports the setup module before any other import (the root route runs on the
  server and in the browser before any other route), puts `ThemeScript` in `<head>`, adds `suppressHydrationWarning`
  to `<html>`, and wraps what `<body>` holds in `<Providers>`, each only when missing. A root route
  that is not the standard shape - one `<html>`, one `<body>` that holds the page - is left as it
  is, with the lines to add.
- It installs `@gild-ui/react` and `@gild-ui/core`.

An app that uses React Router as a library alone (`react-router`, no `@react-router/dev`) renders in
the browser, and is set up as a client-rendered app.

### An app of React Native that runs on the web too

An app of React Native or Expo with `react-dom` in its dependencies (Expo's web build) runs on the web
and on a phone, so `init` sets it up with
[`@gild-ui/react-hybrid`](https://gild-ui.soroush.design/react-hybrid/), the components written once for
both, and checks your React against that package's range:

- It writes `src/theme/` (`theme/` in an app with no `src`): `themes`, as for React; `Providers`, with
  every theme, `ThemeScript` and the base page styles for the web, and the `PortalHost` a phone's
  overlays open in; and `setup`, which configures the engine once.
- It installs `@gild-ui/react-hybrid` and `@gild-ui/core` with your own package manager.
- An app of React Native is started by `registerRootComponent`, `AppRegistry` or Expo Router's root
  layout, no one standard shape, so it edits none: it prints the lines to add - the import of the setup
  module first in the entry, and `<Providers>` around what the root component renders.
- A phone draws the vector shapes (`Icon`, `Checkbox`, `Radio`, the progress circles) with
  `react-native-svg`; an app that does not have it is told to add it with the tool that picks the
  version of its React Native (`npx expo install react-native-svg`).

An app of React Native with no web build is refused, with a pointer to the docs of the hybrid
package. `create` has no starter of React Native.

### A Vue app

An app with `vue` in its dependencies (and no `react`) is set up with
[`@gild-ui/vue`](https://gild-ui.soroush.design/vue/), in each of the four shapes below. In each,
it writes `src/theme/` (`theme/` in an app with no `src`; `app/theme/` in a Nuxt app): `themes` and
`setup`, as for React but of the Vue package; `Providers.vue`, a component with `ThemeProvider`, every
theme and the page's base styles; and `plugins`, `installPlugins(app)`, where `add` puts a library's
plugin. It installs `@gild-ui/vue` and `@gild-ui/core`. A Vue app of another framework (Vike without
vike-vue) is refused, with a pointer to the docs.

**A Vike + Vue app** (`vike` and `vike-vue`, 0.9.5 or later): `setup()` in `+onCreateGlobalContext`,
as for React, and next to the `+config` that extends `vike-vue/config`, `+headHtmlEnd` (the theme
script, and the styles the page used, `extractPageStyles` with the page's render context) and
`+onCreateApp` (the plugins on each Vue app). Its `+Layout.vue` renders what its template holds
inside `<Providers>`, and imports them in its `<script setup>`; one with no layout gets one. A layout
that is not the standard shape - one `<template>`, and a `<script setup>` or no script - and a
`+headHtmlEnd` or `+onCreateApp` of the app's own are left as they are, with the lines to add; a
streamed page has no HTML to collect the styles from, as for React. Its fixture is the app
`npm create vike -- --vue` writes.

**A Vue app rendered in the browser** (no framework, `createApp` in its entry, as create-vue writes
it): the entry imports the setup module before any other import and installs the plugins on the app
it creates (`installPlugins(app)` below `const app = createApp(App)`, or
`installPlugins(createApp(App))`), and the root component it creates the app with renders inside
`<Providers>`. Each in the standard shape only - one `createApp(App)`, a root `.vue` of one
`<template>` - else the lines to add.

**An Astro app with Vue parts** (`astro` and `@astrojs/vue`): `setup()` in an integration of
`astro.config`, as for React; `src/vueApp`, the entry of each Vue app, which installs the plugins,
named in `vue({ appEntrypoint: '/src/vueApp' })` when its `vue()` has no options; and
`src/middleware`, which puts the styles each page uses in its head. Each Vue part of a page is an app
of its own, which `init` cannot tell apart: it says to render each inside `<Providers>`.

**A Nuxt app** (`nuxt`, in `@gild-ui/nuxt`'s range): it installs
[`@gild-ui/nuxt`](https://gild-ui.soroush.design/vue/nuxt/) too, Gild UI's Nuxt module. The theme files
go in `app/theme/` (`theme/` in an app with no `app` folder), the setup giving the engine
`themeCookie()`; `app/plugins/gild` installs the plugins on each Vue app; its config takes the module,
`modules: ['@gild-ui/nuxt']` and `gild: { setup: '~/theme/setup.ts', themeScript }`, which runs the
setup and puts each page's styles and the theme script in its head; and `app.vue` renders what its
template holds inside `<Providers>`. A config that is not the standard shape - one
`export default defineNuxtConfig({` line, no `gild` key, and `modules` on one line - and an `app.vue`
of another shape are left as they are, with the lines to add. Its fixture is the minimal app of
`npm create nuxt`.

## Add a library: `add`

Run it in an app already on Gild UI - one `create` made, or `init` set up - or in a workspace's root
that holds one such app:

```sh
npx @gild-ui/cli add tanstack-query
```

It adds one of the libraries `create` offers, the way `create` wires it into a new app, as far as an
app you wrote allows. With no name, or a name it does not know, it lists them.

| Name              | What it adds                                                                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tanstack-query`  | `@tanstack/react-query`; `data/queryClient` (one client in the browser, one per render on the server), and `QueryClientProvider` in `Providers`     |
| `swr`             | `swr`: it needs no provider, so nothing else                                                                                                        |
| `msw`             | `msw`, for development; the mock API in `mocks/` (its handlers, the browser's worker, the Node server, `startMocks`), and `VITE_MSW=true` in `.env` |
| `zustand`         | `zustand`; a store to start from, `state/counter`                                                                                                   |
| `jotai`           | `jotai`; an atom to start from, `state/counter`                                                                                                     |
| `redux-toolkit`   | `@reduxjs/toolkit` and `react-redux`; `state/store`, and its `Provider` in `Providers`                                                              |
| `react-hook-form` | `react-hook-form`, `zod` and `@hookform/resolvers`; `components/MessageForm`, a form of Gild UI's `TextInput`s that a Zod schema checks             |
| `pinia`           | Vue: `pinia`; a store to start from, `state/counter`, and `app.use(createPinia())` in `theme/plugins`                                               |
| `vee-validate`    | Vue: `vee-validate`; `components/MessageForm.vue`, a form of Gild UI's `TextInput`s that VeeValidate checks                                         |

In a Vue app (one on `@gild-ui/vue`), `tanstack-query` adds `@tanstack/vue-query` and its plugin,
`app.use(VueQueryPlugin, { queryClient: getQueryClient() })`, in the `theme/plugins` `init` wrote,
and `msw` the same mock API; `pinia` and `vee-validate` are Vue's, and the libraries of React
(`swr`, `zustand`, `jotai`, `redux-toolkit`, `react-hook-form`) are refused there, as `pinia` and
`vee-validate` are in a React app. The plugin goes above `return app` in its standard shape; any
other, or a `theme/plugins` that is not `init`'s, gets the lines to add. In a Nuxt app, which builds
with Vite of its own, `msw` writes `plugins/msw.client`, which starts the mock API in the browser,
and leaves you the line that copies its worker into `public/` (`npx msw init public --save`).

The files go in the folder of your code - the one that holds `theme/` (`src/`, `app/` in a React
Router or a Nuxt app, or the app's root) - and `.env` in the app's root. The provider goes inside the
`Providers` `init` wrote, around what they pass on, so every component can read it.

It is careful with your app, as `init` is:

- It shows every change first - the files, each edit as a diff, the install - and writes nothing
  before a yes.
- It never overwrites a file: one the app has already is skipped. It edits `Providers` only in the
  shape `init` wrote them, and only when the file the provider reads is its own; otherwise it prints
  the lines to add.
- When a write fails, it takes back every change it made. The install runs last, with your own
  package manager and no scripts, and adds only the packages the app lacks.
- A second run finds what it added and changes nothing. It runs no git, and reaches no network but
  the install.
- It refuses an app with no Gild UI, and says to run `init` first; a second library of one job (SWR
  in an app with TanStack Query, zustand in one with Redux Toolkit), as `create` does; `msw` in an
  app that does not build with Vite, since its worker is served by msw's Vite plugin and turned on by
  `VITE_MSW`; and `react-hook-form` in an app of React Native, since the form is drawn with
  `@gild-ui/react`.

What is your app's own shape, it leaves to you, with the lines: for `msw`, its plugin in
`vite.config` (`msw({ mode: 'worker-only' })` of `msw/vite`), `await startMocks()` where your app
renders in the browser, and, in an app of Vitest, `mocks/setupTests` in `test.setupFiles`; for
`react-hook-form`, where to render the form. In a Next.js app the form is a client component
(`'use client'`).

| Option         | What it does                                           |
| -------------- | ------------------------------------------------------ |
| `-y`, `--yes`  | Apply without asking                                   |
| `--dry-run`    | Show the changes and exit                              |
| `--json`       | Print the run as one JSON object on stdout (see below) |
| `-h`, `--help` | Show the options of `add` and the libraries            |

`--json` prints one object and nothing else on stdout, and never asks: without `--yes` it is a
preview.

```json
{
  "library": "redux-toolkit",
  "status": "applied",
  "files": [
    { "path": "src/state/store.ts", "action": "create" },
    { "path": "src/theme/Providers.ts", "action": "edit" }
  ],
  "skips": [],
  "manual": [],
  "install": "npm install @reduxjs/toolkit@^2.17.0 react-redux@^9.3.3 --ignore-scripts",
  "installed": true
}
```

`status` is `planned`, `nothing`, `refused`, `rolledBack` or `applied`; `error.message` says why when
it is refused or taken back, or the install failed. `manual` holds the lines left to you.

| Exit code | When                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `0`       | Added, and nothing is left for you                                          |
| `2`       | Added, and lines are left for you to add                                    |
| `3`       | Nothing to add: the app has the library already                             |
| `1`       | Refused, failed and taken back, the install failed, or a wrong command line |

A dry run or a preview exits as the run would: `0`, `2` or `3`.

## Move an app forward: `migrate`

Run it in your app's folder:

```sh
npx @gild-ui/cli migrate
```

It moves an app from `@soroush.tech/design-system` 2.x, or from any earlier Gild UI version, to
the latest version the command line knows, step by step: 2.x to Gild UI 0.1.0, then 0.2.0, then
0.3.0, then 0.4.0, then 0.5.0, then each later release, as every breaking release adds its step. It reads the versions the app is on -
of `@soroush.tech/design-system`, `@gild-ui/react` or any package of the family it lists, from the
range in `package.json` (or the version in `node_modules` when it is later on the same line, as
`0.3.2` for `^0.3.0`) - and starts from the oldest. When `node_modules` holds a later line than
`package.json` asks for (`0.4.0-alpha.2` for `^0.3.0`, as after `package.json` and the lockfile were put
back), it stops and asks you to run your install first: an app that
lists `@soroush.tech/design-system` 2.x and `@gild-ui/vue` 0.1 takes the step to 0.1.0 first.
An app that lists `@soroush.tech/design-system` 2.x and `@gild-ui/react` 0.1 or later has taken
that step unless a file still imports a module of the old package: the step can keep the package,
when a file reads one of its files by path, so it is the imports that tell.
Each step runs on the app as the one before it left it, so an app several versions behind takes
every step in turn, in one run.

| Option           | What it does                                              |
| ---------------- | --------------------------------------------------------- |
| `-y`, `--yes`    | Apply without asking                                      |
| `--dry-run`      | Show the changes and exit                                 |
| `--to <version>` | Move to this version instead of the latest                |
| `--json`         | Print the run as one JSON object (see the script section) |
| `-h`, `--help`   | Show the options of `migrate`                             |

`--to` takes any version from the first step on: migrate runs every step that ends on it or before
it, and the last of them sets the family's ranges to the version itself. A prerelease of a step's
version takes that step, since its changes are in the prerelease. With the steps 0.1.0, 0.2.0,
0.3.0 and 0.4.0, from an app on 0.1:

| `--to`          | Steps               | The family's ranges |
| --------------- | ------------------- | ------------------- |
| `0.2.0`         | 0.2.0               | `^0.2.0`            |
| `0.2.1`         | 0.2.0               | `^0.2.1`            |
| `0.2.1-alpha.0` | 0.2.0               | `0.2.1-alpha.0`     |
| `0.3.0-alpha.1` | 0.2.0, 0.3.0        | `0.3.0-alpha.1`     |
| `0.3.2`         | 0.2.0, 0.3.0        | `^0.3.2`            |
| `0.4.0`         | 0.2.0, 0.3.0, 0.4.0 | `^0.4.0`            |

With no `--to` the target is the latest version the command line carries, except on a prerelease
of the command line: `@gild-ui/cli@alpha` at `0.4.0-alpha.4` moves the app to `0.4.0-alpha.4`, its own
version, released with it, as `0.4.0` is not on npm until it ships, and says so; give `--to` for
another.

The ranges keep your style (see below), and a prerelease is written exactly. A version before the
first step, or before the one the app is on, is refused: migrate moves an app forward only. An app
that has every step on the way already (on 0.3.0, `--to 0.3.1`) has nothing to migrate, and is told
the range to set.

It shows one plan, grouped by step: the dependencies it adds, removes and updates, each file edit
as a diff, and what only you can decide, each with its file and line. Every step is planned on the
app as the steps before it will leave it, and nothing is written until you say yes.

- It runs no git, so it works in a folder with no repository, and committing its changes is
  yours.
- It reads the files of the app's folder, and of `.storybook`; no other hidden folder, no symbolic link,
  no folder of build output or dependencies (`node_modules`, `dist`, `build`, `out`, `coverage`,
  `public`, `storybook-static`, `.next`, `.nuxt`, `.output`, `.vercel`, `.turbo`, `.cache`), and
  nothing your `.gitignore` files ignore: the app's, those in its folders, and those of the folders
  above it up to the root of its repository. It runs no git to read them.
- It applies the steps in order, each step's edits and then its dependencies, and takes back every
  change if a write fails. It installs once, at the end, with your package manager and no scripts.
- Before the install it runs your formatter on exactly the files it changed, so its edits take your
  layout: oxfmt or prettier, found by a config file (`.oxfmtrc.json`, `.prettierrc`, ...), a
  dependency or a script of your app's folder, or of a folder above it up to the root of your
  repository, run through your package manager (`pnpm exec`, `npm exec --no`, `yarn run`, `bun run`),
  which installs nothing. If it fails, the files stay as migrate wrote them and the closing lines list
  them to format; with no formatter found, the closing lines list them too. It runs no other command.
- It prints what is left to you again as a checklist, with the file and line of each item, and then
  one line of what to check once the app runs, which no line of your code shows.
- It keeps the way you write a range: a package it moves to a new version keeps its style (`"0.1.0"`
  becomes `"0.2.0"`, `~0.1.0` becomes `~0.2.0`, `^0.1.0` becomes `^0.2.0`), and a package that takes
  the place of another takes that one's (`@gild-ui/react` for `@soroush.tech/design-system`). A package
  it adds follows your `.npmrc`: exactly with `save-exact=true`, with the prefix `save-prefix` names,
  and with a caret otherwise; it reads the `.npmrc` of the app's folder only. A prerelease is written
  exactly, whatever the style, since `^0.3.0-alpha.1` would let in versions you did not ask for.
- A second run finds the new version and changes nothing.
- When no step starts from the version your app is on, it says so, and what to do.

### Using `migrate` from a script

`--json` prints one JSON object on stdout and nothing else there, for `--dry-run` (the plan) and
for a run that applies. It never asks: without `--yes` it is a preview. The install's output is
not shown.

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

- `status` is `planned`, `nothing`, `refused`, `rolledBack` or `applied`. When it is `refused` or
  `rolledBack`, or `applied` after a failed install, `error` says why: `error.message`, and
  `error.step`, the id of the step (`install` for the install, `null` when no step is to blame).
- `from` and `to` are the version the app was on and the one the steps end on; `null` when the
  command could not tell.
- Paths are from the app's folder, with `/`. `line` and `code` of an item are stable: the code is
  an id of the migration guide (`STY-007`) or of a check (`IMP-SPLIT`). An item is a place in your
  code: what no line shows is a step's `followUp`, the line printed after the checklist (the items
  `POST-OUTPUT` and `POST-TYPES` of earlier alphas are gone).
- `installed` is whether the install ran and succeeded; `lockfileChanged` whether the app's
  lockfile differs after from before.
- `formatter` is the formatter that ran on the changed files and whether it succeeded,
  `{ "name": "oxfmt", "formatted": true }`, or `null` when none ran (a plan, or no formatter found).
  A formatter that fails does not change the status or the exit code.

| Exit code | When                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `0`       | Applied, and nothing is left for a person                                   |
| `2`       | Applied, and items are left for a person                                    |
| `3`       | Nothing to migrate: the app is on the target                                |
| `1`       | Refused, failed and taken back, the install failed, or a wrong command line |

A dry run or a preview exits as the run that applies its plan would, since the plan holds the same
items: `0` when it would leave nothing for a person, `2` when it would leave items, `3` when there
is nothing to migrate. So a script can tell from `--dry-run` that work is left for a person. The exit
codes are the same without `--json`.

### From `@soroush.tech/design-system` 2.x to Gild UI 0.1.0

The first step, `gild-ui-0.1.0`, moves an app from the design system 2.x, with its companion
packages `@soroush.tech/markdown` and `@soroush.tech/hooks`, to `@gild-ui/react`, `@gild-ui/core`,
`@gild-ui/hooks` and `@gild-ui/react-markdown` 0.1.0. The components keep every prop, value and
default: the work is in the imports, the styling and the theme. Commit first, so its changes stand on
their own, read the plan, and take what it leaves to you from the checklist at the end.

**What the step edits**

- **Imports and paths.** Every name goes to its new module, exactly: a component from
  `@gild-ui/react/<Component>`, the theme (`createTheme`, `baseTheme`, the token scales and
  types) from `@gild-ui/core/theme`, helpers from `@gild-ui/core/utils`, and each name of the
  styling system from an entry of its own (`import { ThemeProvider } from '@gild-ui/react/ThemeProvider'`,
  likewise `useTheme`, `styled`, `css`, `keyframes`, `Global`, `useStyle`). The style-prop
  functions the old root re-exported (`space`, `layout`, `get`, ...) come from
  `@soroush.tech/styled-system`. Aliases, `type` imports and your quotes and semicolons are kept;
  imports of one module are merged, and one that goes to several is split. The same goes for
  `export ... from`, `import()`, `require()`, `vi.mock`/`jest.mock`, `import('x').T`,
  `declare module '...'` and the paths named in comments.
- **Dependencies.** `@gild-ui/react` takes the place of the design system, in the same section and
  range style;
  `@gild-ui/core`, `@gild-ui/hooks` and `@gild-ui/react-markdown` are added where an import reaches
  them, as your `.npmrc` says (the moved markdown and hooks packages in the style of the ones they
  replace), and `@soroush.tech/styled-system` at exactly the version `@gild-ui/react` pins, `6.1.1`;
  a `@soroush.tech/styled-system` you list at that version or below (`6.0.0`, `^6.1.0`) becomes exactly
  `6.1.1`, so your app and Gild UI share one copy, which the registration of the style props reaches
  (a caret would install a newer patch beside Gild UI's); `@soroush.tech/markdown`, `@soroush.tech/hooks`
  and every `@emotion/*` package no file names after the step (the engine, its server, its Babel plugin, its
  Jest serializer) are removed; `react` and
  `react-dom` are raised to `19.2.8` where lower, in your range style. An old package a file still reads a file of by
  another path (`npm/@soroush.tech/design-system/package.json`, an alias of `node_modules`) is kept, as a
  devDependency at the version you had, so the import still resolves: change the import, then remove
  the package. A second `migrate` finds no file importing a module of it, so it knows the step was
  taken.
- **`alpha` in a style function.** The theme of a style function holds CSS variables, so a hex pair
  cannot be glued to it: the `alpha` the old utils exported becomes the styling system's, from
  `@gild-ui/react/css`, where a call reads the `theme` of a style function (`({ theme }) =>`, `(theme) =>`).
  A call on a colour of `useTheme()` or of a palette keeps the hex helper of `@gild-ui/core/utils`; a file with
  both imports the styling system's under `styleAlpha`.
- **`css` and `style` on a component.** `style` takes only entries of `StyleSheet.create`: a static
  `css={{ ... }}` or `style={{ ... }}` becomes an entry of one `const styles = StyleSheet.create({
  ... })` at the top of the file, and `css={(theme) => ({ ... })}` that reads only its theme becomes
  a function sheet, resolved at the top of its component with `useStyle`. A 2.x
  `useStyle({ getStyles: (theme) => ({ ... }) })` becomes a function sheet the same way.
- **The theme.** When every `createTheme` call of a file has the same `components` and the file
  collects its themes in one place, `components` moves to `defineThemes(themes, components)` and the
  names you export stay (the themes object is exported too, by its name); `Theme['components']` is
  `ThemeComponents`; `declare module` blocks of the old theme module are the core's. `Theme` is your
  registered theme now, so a theme annotated with it would read its own type once you register your
  themes: `: Theme`, `: Record<K, Theme>` and `satisfies` either come off every value built as a theme
  (`createTheme(...)`, `defineThemes(...)`, an object literal), and its type is inferred. A parameter
  typed `Theme` keeps it, and an import of `Theme` nothing uses then goes.
- **`baseTheme`.** In 2.x it was a complete dark theme; in 0.1.0 it is the structure of every theme
  with no color, and the dark theme it was is `darkTheme`. Where your app reads it as a theme - a
  provider's `theme`, `serverTheme`, `baseTheme.palette...`, a spread, a `createTheme(baseTheme, {
  ... })` that sets a few colors - it reads `darkTheme`, so the app looks the same. A
  `createTheme(baseTheme, { ... })` that sets every color group in full keeps `baseTheme`.
- **The registration.** In the TypeScript file that exports the `defineThemes` result, it adds
  `declare module '@gild-ui/core/theme' { interface Register { themes: typeof themes } }`, as `init`
  writes it, so `color="brand"` and the other values your themes add type-check. Beside it goes the
  opt-out of the style props, `declare module '@soroush.tech/styled-system' { interface Register {
  values: 'wide' } }`, so `p="13px"` and the other raw values keep working as in 2.x: remove it and the
  style props take only your themes' tokens. An app that lists no `@soroush.tech/styled-system` gets it
  at exactly the version `@gild-ui/react` pins, so the declaration resolves to Gild UI's copy. A piece of the themes typed with a key of `Theme`
  (`const layout: Theme['layout'] = ...`), in that file or one it imports, takes the type of its
  scale (`ThemeLayout`): `Theme` is the registered themes now, and the annotation would read the
  themes it is part of. It adds none of this when a file of your app declares `Register` already,
  and none in JavaScript. An app of one theme (the only `createTheme` call of the app, a top-level
  `const`) gets the same: `export const themes = defineThemes({ editor: createTheme(...) }, {})`, the
  key named after the const (`editorTheme` -> `editor`), with the const kept
  (`export const editorTheme = themes.editor`), so your imports of it keep working.
- **The server extraction.** In the render file of a server-rendered app, the previous engine's
  server, made from the 2.x `styleCache` and destructured into its functions (or read by member), is
  `styleServer` of `@gild-ui/react/server`: `styleServer.extractCriticalToChunks(html)` and
  `styleServer.constructStyleTagsFromChunks(chunks)`. The factory's import and call go, and the
  `styleCache` import when nothing else reads it. The server package goes from `package.json` once no
  file names it; a test that still mocks it keeps it, and its item says to remove the package once that
  test is changed.
- **The global styles.** A function of the theme that returns a `css` template of plain rules and is
  given to `Global` (`<Global styles={[globalLocalStyles, globalStyles]} />`) returns the style object
  instead, typed with `StyleTheme` of `@gild-ui/react`, the theme `Global` gives a function:
  `(theme: StyleTheme) => ({ html: { fontFamily: theme.fonts.body }, '#root': { minHeight: '100dvh' } })`.
  A template with an at-rule, a nested rule, a comment or a call in it is left to you.
- **The setup module.** It writes `setup.ts` next to the module that collects the themes, importing
  them by that name: `export function setup() { configure({ serverTheme: themes.<first> }) }`, with
  `configure` from `@gild-ui/react/engine`, and calls `setup()` at its end. The theme the app starts in is what server components, and
  a component with no provider above it, read: the step reads it from the first value of the `useState`
  your `ThemeProvider`'s `theme` follows (`isDark ? dark : light` with `useState(true)`, `mode ===
  'dark' ? dark : light`, `themes[mode]` with `useState('dark')`), and when it cannot, it configures the
  first of your themes and reports `SET-003`: confirm it. An app of one theme the step cannot collect
  gets the module too, and its file exports the theme. It then runs the module in
  the entry of the framework it detects, the way `init` detects it, and never overwrites a file:
  - Vike: `+onCreateGlobalContext` next to the global files (`+config`, `+onRenderHtml`), or the call
    first in the `onCreateGlobalContext` the app has;
  - Vite and React Router (and any client-rendered app): its import before any other, in the file that
    starts the app and in `entry-server` when there is one;
  - Next.js: `instrumentation.ts` (the call goes first in an existing `register()`), and its import
    first in `instrumentation-client.ts` and the root layout, which `next build` needs as it never calls
    `register()`. Below Next.js 15.3, which does not run `instrumentation-client`, the step writes no
    such file and reports (`SET-002`) the lines to put in the root client component;
  - Astro: an integration in `astro.config` that runs `setup()` before the islands hydrate and on the
    server.

**What is left to you**, each with its file and line, what is wrong there and what to do:

- Imports the step cannot place: a namespace or default import of a path whose names are now in
  several modules, a path built at run time, a name that no longer exists (`TabsVariants`,
  `ComponentStyle`, `ComponentVariant`, `CardSlotIconProps`, `CardSlotTypographyProps`,
  `ThemeCustomizationOptions`), and a file of an old package read by another path, which keeps that
  package as a devDependency until you change the import.
- Styling that depends on props or state: a `css` or `style` that is not a static object or a
  theme function, `css` on an element that is not a component, a component without a body to put a
  hook in. Put the part that does not change in a sheet, and give the part that does to a style prop
  of the component (`width={...}`) or a live value (`useStyleValue`).
- The theme: `components` that is not shared by every theme, an augmentation of `Theme` with
  `components`, and themes the step cannot find in one place, which you wrap in `defineThemes` and
  register yourself (`declare module '@gild-ui/core/theme' { interface Register ... }`).
- Which theme the app starts in (`SET-003`), when the step could not read it, and a setup file of the
  tests written with `require` (`SET-004`: the line to add). The step also imports the setup module first in
  the setup files of your Vitest or Jest config, in files named `setupTests`, `vitest.setup` or
  `jest.setup`, and in `.storybook/preview`.
- The setup module and its calls (`SET-001` and `SET-002`): when no module collects your themes in
  one place, or `setup.ts` already exists, the step writes nothing and prints the module to write; when
  an entry of your framework is not the standard shape (`+onCreateGlobalContext` that is not a function
  of that name, an `instrumentation.ts` with no `register()`, an Astro config with no list of
  integrations, an app with no file that starts it or several), it prints the exact lines to add.
- Server rendering: the registry hook, the critical-style extraction of the old engine in any other
  shape (the item names the package to remove once no file imports it), `createCache` and its
  `nonce`. There is no registry now; the setup guide has the new files. Next.js apps with
  server components also give the engine their server theme: the step writes `setup.ts` and its calls (above).
- Calls whose meaning changed: `css` (no function inside it now), `withTheme`,
  `.withComponent`, a `styled` tag with props of its own and no `shouldForwardProp`, token
  arithmetic in a style function, where `theme` holds CSS variables (`alpha`, `negate` and `calc()`
  take its place; a `theme` of `useTheme()` holds the values, and is not reported), the Tooltip
  arrow's `style`, nested providers and portals. A `keyframes` value is the animation's name now, a
  string: using it in a style works as before, and only a read of `.name`, `.styles` or `.anim` on it
  is reported.
- What reads the old output: selectors and tests on class names and style elements, and the old
  engine's JSX and Babel settings (one in a `//` or `#` comment is off, and not reported). The command is `npx @gild-ui/cli init` where a script
  ran `design-system init`.
- Peer ranges, and React 18 pinned anywhere but the dependencies.

After the checklist, one line sends you to the list below: what no line of your code shows.

#### What to check once the app runs

Run your type check and your tests, and look at the screens and the tests that read the rendered page.

The tests:

- `jsdom` is raised to 31 (`^29` -> `^31`), which reads a style in a cascade layer, and also applies
  `@media` rules at its fixed window of 1024px, which jsdom 29 did not. A test that queries an element
  a media query shows or hides at that width (a menu that is a drawer below a breakpoint, a column
  hidden on small screens) may find another element, or none: query with `{ hidden: true }`, or set the
  window to the width the test means.
- The files the step creates have no tests: the setup module, and the entry that calls it (Vike's
  `+onCreateGlobalContext.ts`, an `instrumentation.ts`, an Astro integration). In an app that holds
  every file to 100% coverage, give each one a test, as for `+onCreateGlobalContext.ts`:

  ```ts
  import { describe, expect, it, vi } from 'vitest'

  vi.mock('../theme/setup', () => ({ setup: vi.fn() }))

  import { setup } from '../theme/setup'
  import { onCreateGlobalContext } from './+onCreateGlobalContext'

  describe('+onCreateGlobalContext', () => {
    it('configures the engine before any page renders', () => {
      onCreateGlobalContext()
      expect(setup).toHaveBeenCalledOnce()
    })
  })
  ```

- A test that mocked the previous engine's server (`vi.mock` of its `create-instance`) tests code
  that is gone: test that the page's styles come from `styleServer` instead, then remove the server
  package once no file names it.

The output:

- Theme tokens are CSS variables, `--gild-<scale>-<key>`, declared on `:root` by the outermost
  `ThemeProvider`, so the rules hold `var(...)` where they held a colour or a size, and switching the
  theme changes that one rule.
- A colour with an opacity is `color-mix(in srgb, <color> N%, transparent)`: the hovers, outlines and
  selected states of Tabs, Menu, MenuItem, NumberInput, Breadcrumbs and RangeInput match the earlier
  ones to the nearest percent, and a browser without `color-mix()` shows no tint.
- `theme.text.inherit` is the keyword `inherit` itself, so `background-color: inherit` and the like
  take effect now.
- The interactive components carry `'use client'` and the static ones none, so a server component
  can import any of them.
- The thumbs of a RangeInput, the bar of a LinearProgress and the arrow of a Tooltip are placed by a
  class and a CSS variable, with no `style` attribute: a test that reads `style="left: 40%"` reads the
  computed style instead.
- On View, Table and its parts, when two style props write the same CSS property (`bg` and
  `background`, `color` and a typography prop), the colour props now come after typography and
  border, so they win where the other one won before.

The types:

- `useTheme()` and the `styled` callbacks are typed with your registered themes: the keys they add
  type-check; with no registration, only the built-in ones.
- `useDefaultProps(name)` returns the component's own props, each optional.
- `createTheme` takes a new key of a scale (`palette`, `sizes`, `space`, ...) only as a whole entry,
  and no `components`.
- Once your themes are registered, `<ThemeProvider theme={x}>` rejects a theme with a key your
  themes lack.
- In a `components` callback (`styleOverrides`, `variants`), `theme` is the built-in shape: a token
  you added needs a cast there, or `useTheme()`.
- `CSSObject` is the new engine's style object: no `label` key, and selectors are typed.

The step's folder, `src/migrate/steps/gild-ui-0.1.0/`, holds the inventory it works from, the
fixtures it is tested on (the documentation app of 2.2.0 and the files `init` wrote) and a README.

### From Gild UI 0.1 to 0.2

The step `gild-ui-0.2.0` moves an app on any package of the family at 0.1: `@gild-ui/react`,
`@gild-ui/core`, `@gild-ui/hooks`, `@gild-ui/react-markdown`, `@gild-ui/vue`, `@gild-ui/vue-markdown`,
`@gild-ui/react-native` or `@gild-ui/react-native-markdown`, so an app of only Vue or only React
Native is moved too. Every one of them the app lists goes from 0.1 to `0.2.0`, in the section and
range style it is in (`^0.1.0` to `^0.2.0`, `"0.1.0"` to `"0.2.0"`); `@gild-ui/react-hybrid` is new in 0.2 and no app has it yet. The props, the entry points
and the themes are the same, so no line of the code is edited.

**What it leaves to you**

- **Each use of `TransferList`**, of `@gild-ui/react`, `@gild-ui/vue` or `@gild-ui/react-native`:
  an element (`<TransferList ...>`, a tag of a Vue template, `transfer-list` too), a call that takes
  it (`h(TransferList, ...)`, `styled(TransferList)`), an `import()` of its entry, an export of it,
  and an import nothing in the file uses. Its lists have no padding or shadow of their own any more,
  which they had by mistake: if the app relied on the 16px padding inside the lists, add it with
  `slotProps.list` or `theme.components.TransferList.styleOverrides.list`.

#### What to check once the app runs on 0.2

The fixes of 0.2 that change what an app shows, which no line of the code shows:

- An `AppBar`'s `size` sets its padding and font size and no longer reaches the layout props of the
  `Flex` under it.
- A `TextInput` keeps the `placeholder` and `type` of its `inputProps` when its own are not set.
- A `ContextMenu` closed by Escape or a chosen row calls `onClose` once (Vue emits `close` once),
  with its first reason.
- A `ToggleButtonGroup` right to left (the page's `dir` or a `Direction`, with no `rtl()`) marks the
  selected button on its start edge, where it marked its end.
- In Vue, `styled` over a component with a `shouldForwardProp` keeps the filtered props off that
  component, as it does off a tag (UmberStyle 0.16).

The step's folder, `src/migrate/steps/gild-ui-0.2.0/`, holds its fixtures: an app of the family, an
app of only Vue, one of only React Native, one that uses `TransferList`, and two half moved, which
take both steps in one run: one on `@soroush.tech/design-system` 2.x and `@gild-ui/vue` 0.1, and one
on `@soroush.tech/design-system` 2.x and `@gild-ui/react` 0.1 with a file that still imports the old
package and one that reads its `package.json` by path.

### From Gild UI 0.2 to 0.3

The step `gild-ui-0.3.0` moves an app on any package of the family at 0.2: `@gild-ui/react`,
`@gild-ui/core`, `@gild-ui/hooks`, `@gild-ui/react-hybrid`, `@gild-ui/react-markdown`,
`@gild-ui/react-native`, `@gild-ui/react-native-markdown`, `@gild-ui/vue` or `@gild-ui/vue-markdown`.
Every one of them the app lists goes to `0.3.0`, in the section and range style it is in. An app on 0.1, or on
`@soroush.tech/design-system` 2.x, takes the steps before it first, in the same run.

The MCP server of Gild UI moved with 0.3: its package is `@gild-ui/mcp` (it was
`@soroush.design/mcp`, and `@soroush.tech/mcp` before that), its bin is `gild-ui-mcp` (it was
`soroush-mcp`), and the hosted server answers at `https://mcp.gild-ui.soroush.design`.
`https://mcp.soroush.design` no longer answers; `https://mcp.gild-ui.soroush.design/mcp` still does,
as an alias the docs no longer give. The step:

- replaces `@soroush.design/mcp` or `@soroush.tech/mcp` in package.json with `@gild-ui/mcp` `0.2.0`,
  in the same section and range style (an exact version stays exact, `^` and `~` stay);
- in `.mcp.json`, `.cursor/mcp.json` and `.vscode/mcp.json`, rewrites a value that is a former address
  of the hosted server to `https://mcp.gild-ui.soroush.design`, and a value that is a former package
  (alone or with `@latest`) to `@gild-ui/mcp`, and changes nothing else in those files.

The command line moved with 0.3 too: it is `@gild-ui/cli` (it was `@soroush.design/cli`, which stays
at 0.3.2), released with the family at its version; its bin, `soroush-design`, is the same. The step
replaces `@soroush.design/cli` in package.json with `@gild-ui/cli` `0.3.0`, in the same section and
range style.

A theme writes its lengths with `px()` and `rem()` in 0.3: `px(10)` is `'10px'` on the web and `10`
on a phone, so the engine is given no list of length keys
([Lengths](https://github.com/soroush-tech/gild-ui/blob/main/packages/react/docs/theming.md#lengths-px-and-rem)).
`@gild-ui/core/theme` exports `px` and `rem`, and the root of `@gild-ui/react`, `@gild-ui/vue`,
`@gild-ui/react-native` and `@gild-ui/react-hybrid` exports them with `ms`. The step:

- in a theme written as a literal object in a call of `createTheme` or `defineThemes` of
  `@gild-ui/core/theme`, or of `defineTheme` of a platform's `engine` entry, rewrites a length
  written as text in px or rem, and `'0'`, to `px()` or `rem()` (`'10px'` -> `px(10)`, `'1.5rem'` ->
  `rem(1.5)`), under `space`, `radii`, `borderWidths`, `fontSizes`, `icon`, `avatar`,
  `letterSpacings`, `breakpoints`, `blur` and the widths and bars of `layout`, and imports the helper
  beside the theme function;
- takes `lengthKeys` and `timeKeys` out of the options of `configure`.

A `Skeleton` is filled with `skeleton.base` in 0.3, a token of the theme beside `skeleton.highlight`,
where it was a veil of `text.primary`, which a brand colour of the text tinted
([Every color yours](https://github.com/soroush-tech/gild-ui/blob/main/packages/react/docs/theming.md#every-color-yours-in-full)).
`lightTheme` and `darkTheme` have it, so a theme on them needs nothing; a theme that sets its
`skeleton` in full sets `base` too. The step, in a theme on `baseTheme` (`createTheme(baseTheme, { ... })`)
or a theme of `defineThemes` written as a literal object whose `skeleton` has no `base`, writes Gild
UI's own: `'#1A1A1A1C'` (`alpha('#1A1A1A', 0.11)`) in a light theme and `'#F2F2F21C'`
(`alpha('#F2F2F2', 0.11)`) in a dark one. A theme is light or dark by its `colorScheme`, its entry of
`defineThemes` (`light`, `dark`), or the name of its variable (`brandDark`); it never takes the colour
of the text. A theme on `lightTheme` or `darkTheme` whose own `colorScheme` is the other scheme -
`createTheme(darkTheme, { colorScheme: 'light', ... })`, which is how the first step writes a light
theme of `@soroush.tech/design-system` 2.x - would take a fill for the other scheme's surfaces: where it
sets `skeleton` with no `base`, the step writes the `base` of its own scheme.

**What it leaves to you**

- **A former address of the hosted server it does not rewrite** (`MCP-001`): inside a longer value
  of those settings, in a script of package.json, or in any other file of the app, a README or a
  settings file of another client among them. Put `https://mcp.gild-ui.soroush.design` in its place.
- **A former package or bin it does not rewrite** (`MCP-002`): a version pinned in the settings
  (`@soroush.design/mcp@0.1.5`), the bin `soroush-mcp` as a command, a script of package.json
  (`npx -y @soroush.design/mcp`), or an import of `createMcpServer`. Replace the package with
  `@gild-ui/mcp`, at a version it has (0.2.0 or later), and the bin with `gild-ui-mcp`. A
  `ContentBundle` passed to `createMcpServer` carries a `serverVersion` now.
- **The former package of the command line** (`CLI-001`): a script of package.json or a line of
  another file that names `@soroush.design/cli` (`npx @soroush.design/cli migrate`). Write
  `@gild-ui/cli` in its place; a script that calls the bin `soroush-design` needs nothing, and nor does
  the first line of a file `init` wrote (`// Set up by Gild UI (@soroush.design/cli init).`), by which
  `init` still knows the file.
- **A length of a theme it does not rewrite** (`LEN-001`): a computed one (`` `${step * 2}px` ``, a
  variable, a call), a spread into a scale from elsewhere than Gild UI's own themes, a theme passed
  to `createTheme` by name, or a file that names `px` or `rem` already. If it holds a length in px or
  rem, write it with `px()` or `rem()`.
- **A length in a unit a phone does not read** (`LEN-002`): `em` outside `letterSpacings`, `vw`,
  `calc()`, `min()`. Write it in px or rem if the theme runs on a phone.
- **A bare number under `space`, `radii`, `borderWidths` or `fontSizes`** (`LEN-003`): the engine
  still gives it px on the web, and warns in development. Write it with `px()`
  (`fontSizes: px(12, 14, 16)`); code that reads the real value with `useTheme()` then reads `'12px'`
  on the web.
- **A skeleton with no `base` it does not write** (`SKEL-001`): a theme it cannot tell light or dark, a
  `skeleton` not written in the call or that takes keys from a spread, or a theme on `baseTheme` it
  cannot read. Give `skeleton.base` a neutral colour that shows on the theme's surfaces, not the colour
  of the text.
- **A settings file that does not read as JSON, or a source file with a theme that does not parse**
  (`PARSE`), left as it is.

migrate reads no settings outside the app's folder: a client set up for your user (Claude Code's
`claude mcp add` without `--scope project`, Claude Desktop, your editor's user settings) keeps the
address it has until you change it there.

The step's folder, `src/migrate/steps/gild-ui-0.3.0/`, holds its fixtures: an app of the family with
every shape of the MCP move, the command line pinned exactly, and a theme, an app of only React Hybrid, an app with every shape of the
lengths, an app whose themes on `baseTheme` set the skeleton's highlight alone, and two that take every step to 0.3.0 in one run: one on 0.1, and one on
`@soroush.tech/design-system` 2.x.

### From Gild UI 0.3 to 0.4

The step `gild-ui-0.4.0` moves an app on any package of the family at 0.3: `@gild-ui/react`,
`@gild-ui/core`, `@gild-ui/hooks`, `@gild-ui/react-hybrid`, `@gild-ui/react-markdown`,
`@gild-ui/react-native`, `@gild-ui/react-native-markdown`, `@gild-ui/vue` or `@gild-ui/vue-markdown`.
Every one of them the app lists goes to `0.4.0`, in the section and range style it is in, and so does
`@gild-ui/cli`, released with the family at its version. An app on 0.2, 0.1, or on
`@soroush.tech/design-system` 2.x, takes the steps before it first, in the same run.

0.4 is still being written: what else it changes joins this section, and the step, as it lands.

The registry of the Next.js App Router is a package of its own in 0.4, `@gild-ui/next`, and
`@gild-ui/react/next` is gone. The step rewrites every place a source file names that module - an
`import`, an `export ... from`, a dynamic `import()`, a `require()`, a test's `vi.mock()` or
`jest.mock()`, a type's `import()` - to `@gild-ui/next`, in the quote the file wrote, and when it
rewrote one, adds `@gild-ui/next` at `0.4.0` to package.json, in the section and range style of
`@gild-ui/react`.

`lightTheme` and `darkTheme` of 0.4 carry neutrals made for their own surfaces: `control`, which
an unchecked Checkbox and Radio and the label of all three are drawn in (and a Switch that is off its
track and thumb), and
`palette.default`, which text and icons in the neutral color are drawn in. A theme on one of them that
is the other scheme - a light theme on `darkTheme`, as `migrate` writes every light theme of
`@soroush.tech/design-system` 2.x - takes both for the other scheme's surfaces: a Switch's label drawn
in `#B8B8B8` on a light page reads at 1.9:1, where 0.3 drew it in the theme's `text.secondary`. The
theme is the other scheme by its own `colorScheme` (`'light'` on `darkTheme`), or by its own `text` or
`background` taken from the other theme (`text: lightTheme.text`). In a theme written in a call of
`createTheme`, `defineThemes` or a platform's `defineTheme`, on `lightTheme` or `darkTheme`
(`createTheme`'s first argument, or `...darkTheme` in the theme), the step writes what the theme does
not set itself:

```ts
export const light = createTheme(darkTheme, {
  control: lightTheme.control,
  palette: { default: lightTheme.palette.default },
  colorScheme: 'light',
  background: lightTheme.background,
  text: lightTheme.text,
})
```

`darkTheme`'s in a dark theme on `lightTheme`, and `palette` only where the theme sets none
(`createTheme` merges it into its base's). It imports the theme of the scheme from
`@gild-ui/core/theme` where the file does not.

`defaults.neutralColor` is gone in 0.4: Checkbox, Radio, Switch, ToggleButton and ToggleButtonGroup are
`'default'` unless given a `color`, which a theme sets in `components`. In the same themes, the step moves
the value to the `defaultProps.color` of the five, in a `components` it writes where the theme has none,
or into the theme's own `components` where it names none of the five:

```ts
// before
createTheme(lightTheme, { defaults: { neutralColor: 'secondary', size: 'md' } })
// after
createTheme(lightTheme, {
  components: {
    Checkbox: { defaultProps: { color: 'secondary' } },
    Radio: { defaultProps: { color: 'secondary' } },
    Switch: { defaultProps: { color: 'secondary' } },
    ToggleButton: { defaultProps: { color: 'secondary' } },
    ToggleButtonGroup: { defaultProps: { color: 'secondary' } },
  },
  defaults: { size: 'md' },
})
```

The theme group `control` lost `color`, which nothing reads, and took `paper`, the background of every
form input. The step takes `color` out of a theme's own `control`, and in a theme on `baseTheme` whose
`control` has no `paper`, writes the theme's own `background.paper` there. A theme on `lightTheme` or
`darkTheme` takes their `paper`.

What 0.4 changes in how the controls look needs no change to your code, and is neither migrated nor
reported: the `light` and `dark` shades of the palettes, the smaller Switch and its `shape`, the tracks of
a RangeInput, a LinearProgress and a CircularProgress, the inputs on `control.paper`, and the Switch that
mirrors right to left.

What it reports, with the file and the line:

- **`@gild-ui/react/next` anywhere else in code** (`NEXT-001`): a string in a setting
  (`optimizePackageImports`), a path below the entry, a template with a value in it. If it names the
  registry's module, write `@gild-ui/next` in its place, and add `@gild-ui/next` at the version of
  `@gild-ui/react` if the app does not list it.
- **A step of a theme's `icon` that is not a length in px or rem** (`ICON-001`): another unit
  (`'1.5em'`, `'2vw'`), a value the browser computes (`calc()`, `var()`), a bare number, or a value
  computed in the app (a variable, a call, a template with a value in it), or a call of `em()` - in a
  literal theme given to `createTheme`, `defineThemes` or a platform's `defineTheme`. 0.4 takes a step
  of `icon` in px or rem only, which a phone reads as a number: write the length meant with `px()` or
  `rem()` (`px(20)`, `rem(1.25)`). `'20px'` and `'1.25rem'` as text are taken as they are.
- **A step of a theme's `letterSpacings` that is not a length in em or px** (`LSP-001`): a keyword
  (`'normal'`), another unit (`'0.1rem'`, or `rem(0.1)` under any name you import it by), a bare
  number, or a value computed in the app, in the same themes. 0.4 takes a step of `letterSpacings` in em
  or px only, which a phone reads against the size of the text, or as a number: write the length meant
  with `em()` or `px()` (`em(0.05)`, `px(1)`). `'0.05em'` and `'1px'` as text are taken as they are.
- **The name of `useSwitchTheme` where `'system'` breaks it** (`SWITCH-001`). 0.4 names `'system'` in
  the switch: while it follows the system's colour scheme the name is `'system'`, and the type of the
  name, and of what `setTheme` takes, includes it. Reported: a theme read by the name
  (`themes[name ?? 'light']`) and a switch over the names that returns for each, or checks it covered
  them all, with no case for `'system'` - in TypeScript neither type-checks any more (a cast,
  `themes[name as Name]`, still does, and is left). In an app that follows the system
  (`defaultTheme="system"` on a provider, `ThemeScript` or a wrapper of its own), where 0.3 gave the name
  of the theme the system picked and 0.4 gives `'system'` until a theme is chosen, every read of the name
  is reported but `setTheme(name)` and a check for `undefined`. Leave `'system'` out first, or read the
  theme shown with `useTheme()` (its `colorScheme`). Anything else that takes a theme's name alone, an
  argument of a function of yours, shows in your type check.
- **A selector on `data-theme` in an app that follows the system** (`SWITCH-002`): a line of a stylesheet
  (`[data-theme="dark"] a { ... }`) or a string of a source file. Under `defaultTheme="system"` 0.4 writes
  nothing on `<html>` while nothing is chosen (0.3 wrote the theme the system picked), so the selector
  matches nothing then: style it with `when('dark')` or `whenScheme('dark')` of the platform's `/css`
  entry, or add the same rules under `@media (prefers-color-scheme: dark)` for `:root:not([data-theme])`.
- **A `Tab` given `secondaryAction`** (`TAB-001`): the attribute of an element (`<Tab secondaryAction={...}>`
  of `@gild-ui/react`, `@gild-ui/react-native` or `@gild-ui/react-hybrid`), the slot of a Vue template
  (`<template #secondaryAction>`, `v-slot:secondary-action`) or of a render function
  (`h(Tab, props, { secondaryAction })`). 0.4 took the prop: it put a control inside the tablist, which
  owns tabs alone. Give the tab its actions as the rows of a menu, `contextMenuItems` (the entries a
  `Menu` takes as `items`, each with its `onClick`), and name the menu with `contextMenuLabel`: the tab
  draws the button that opens it, and Shift+F10 opens it from the focused tab. Something to show that is
  not a control, a badge, goes in `label`; `slotProps.secondaryAction` and the theme's
  `styleOverrides.secondaryAction` of `Tab` are `contextMenuButton`.
- **A `defaults.neutralColor` the step cannot move** (`NEUTRAL-001`): the theme's `components` names one
  of the five already, has a spread, or is no literal. Merge the entries the message gives -
  `components: { Checkbox: { defaultProps: { color: ... } }, ... }` - into its `components`, and take
  `neutralColor` out of `defaults`.
- **A theme on `baseTheme` whose `control` has no `paper`** (`PAPER-001`), where the theme sets no
  `background.paper` in its own literal `background`: add `paper` to `control`, the theme's paper as a
  rule.
- **The theme group `switch`** (`SEL-001`): the group of a literal theme given to `createTheme`,
  `defineThemes` or a platform's `defineTheme`, a read of `theme.switch.thumb`, and the type `ThemeSwitch`
  of `@gild-ui/core/theme`, imported or augmented. 0.4 replaced the group with `control`
  (`{ track, thumb, paper }`), one group for Checkbox, Radio and Switch when they are off or unchecked,
  whatever their color (on or checked, they are drawn in their palette color), and for the form inputs:
  rename it (`thumb` keeps its name, `ThemeSwitch` is `ThemeControl`), and in a theme built on
  `baseTheme` add `track`, the track of a switch that is off, the line of an unchecked checkbox and radio and the unfilled track of a RangeInput, LinearProgress and CircularProgress: a color that stands out at 3:1 from every surface of the theme, with the thumb at 3:1 on it, as
  `lightTheme`'s and `darkTheme`'s are; and `paper`, the background of the form inputs, as their
  `background.paper` is.
- **A theme's own `palette.default` that does not read as text** (`PAL-001`). 0.4 made `palette.default`
  a color that reads as text: a component whose color is `'default'` (given, or the theme's
  `defaults.color`) draws its text and icons in it - an outlined or a text Button, a MenuItem, the value
  of a field, a selected Tab, and a checked Checkbox, Radio or Switch, `default` unless given a color. A theme that
  sets its own keeps it, and the surface tone of 0.3 (`#C4C4C4` on a light page) reads at 1.5:1. The step
  measures a `main` written as a hex color, in a literal theme given to `createTheme`, `defineThemes` or a
  platform's `defineTheme`, on the theme's `background.default` and `background.paper` - its own where it
  writes them as hex colors, else those of the `lightTheme` or `darkTheme` it is built on - and reports one
  under 4.5:1 with each ratio, or one it could not measure: a `main` that is no hex color (a variable of
  the app's own scale, `kineticSurface[600]`), or surfaces of the app's own. Give it a neutral
  darker than the surfaces in a light theme and lighter in a dark one, with a `contrastText` that reads at
  4.5:1 on its `main`, `light` and `dark`: `lightTheme` takes `#545454` and `#F2F2F2`, `darkTheme`
  `#B8B8B8` and `#1A1A1A`.
- **`color="default"` on a Checkbox, Radio or Switch** (`CTRL-001`): the attribute of an element of
  `@gild-ui/react`, `@gild-ui/react-native` or `@gild-ui/react-hybrid`, and of a tag of a template of
  `@gild-ui/vue` (`color="default"`, `:color="'default'"`). 0.4 draws it in `palette.default`, as any
  palette color, where 0.3 drew it in `text.secondary`: checked or on in `palette.default`, and unchecked or off, whatever the color, in `control.track` and `control.thumb`. It is
  their color when none is given, so it can go.
- **A theme on the other scheme's theme that the step cannot give its scheme's neutrals** (`SCHEME-001`),
  one report a group: a theme with a spread of your own, which may set it; a `palette` of its own with no
  `default`; a group `switch`, which becomes its `control` (`SEL-001`); or a file whose code
  names `lightTheme` (or `darkTheme`) itself. Set `control: lightTheme.control` and
  `palette: { ...its palette, default: lightTheme.palette.default }` - `darkTheme`'s in a dark theme.
  Reported the same, and never edited: **a theme on another theme of your app whose scheme differs** - a
  `colorScheme` literal of its own that is not the scheme its base comes to - with no `control` or
  `palette.default` of its own. Its base is a theme of the same file (a `const` bound to a call of
  `createTheme` or a platform's `defineTheme`) or one it imports from a file of your app by a relative
  path, followed to a `colorScheme` literal or to `lightTheme` or `darkTheme`. A dark theme on your light
  one takes the light neutrals (the ones the step writes in the light theme, or your own), and its labels
  turn pale:

  ```ts
  const light = createTheme(darkTheme, { colorScheme: 'light' }) // given lightTheme's neutrals
  const dark = createTheme(light, { colorScheme: 'dark' }) // reported
  ```

  Set `control: darkTheme.control` and `palette: { ...its palette, default: darkTheme.palette.default }`
  in the dark theme (`lightTheme`'s in a light theme on a dark one). A base the step cannot follow - a
  call, a module of a package or an alias, a file that is not there or does not parse, a `colorScheme`
  that is not a literal - and a theme with a spread of its own besides its base are not reported.

- **A source file with a theme, or one that names `@gild-ui/react/next`, `useSwitchTheme`, a `Tab`'s
  `secondaryAction`, the theme group `switch`, a `palette` or `color="default"`, that does not parse**
  (`PARSE`), left as it is.

The step's folder, `src/migrate/steps/gild-ui-0.4.0/`, holds its fixtures: an app of the family on
0.3 with the command line, in each range style, an app with every shape of `icon`, one with steps of
`letterSpacings` taken and reported, a Next.js app that
imports the registry from `@gild-ui/react/next`, an app that reads a theme by the name of
`useSwitchTheme`, one that follows the system, one whose tabs are given `secondaryAction` in React and
Vue, one whose themes set and read the group `switch`, one whose themes keep the neutral of 0.3, one
whose checkboxes, radios and switches are given `color="default"` in React and Vue, one whose themes
on the other scheme's theme are given its neutrals or reported, one whose dark theme is built on its
light one, and two that take
every step to 0.4.0 in one run: one on 0.1, and one on `@soroush.tech/design-system` 2.x.

### From Gild UI 0.4 to 0.5

The step `gild-ui-0.5.0` moves an app on any package of the family at 0.4: `@gild-ui/react`,
`@gild-ui/core`, `@gild-ui/hooks`, `@gild-ui/react-hybrid`, `@gild-ui/react-markdown`,
`@gild-ui/react-native`, `@gild-ui/react-native-markdown`, `@gild-ui/vue` or `@gild-ui/vue-markdown`.
Every one of them the app lists goes to `0.5.0`, in the section and range style it is in, and so do
`@gild-ui/next`, `@gild-ui/mcp` and `@gild-ui/cli`, released with the family at its version. An app on
0.3, 0.2, 0.1, or on `@soroush.tech/design-system` 2.x, takes the steps before it first, in the same
run: an app on 0.3 that imported `@gild-ui/react/next` is given `@gild-ui/next` by the step to 0.4.0,
and this one moves it to 0.5.0.

0.5 is still being written: what else it changes joins this section, and the step, as it lands.

`styleCache` of `@gild-ui/react/engine` and `@gild-ui/vue/engine` is deprecated in 0.5, and removed in
0.6: `getStyleCache()` returns the cache the engine writes to when it is called, where `styleCache` is a
live binding that a module copying it before `configure` keeps the first of. The step rewrites a named
import of `styleCache` from an engine entry, renamed or not, to `getStyleCache`, and each use of it to
`getStyleCache()`: `<CacheProvider value={getStyleCache()}>`, `extractPageStyles(getStyleCache(), html)`.
What it cannot rewrite with one right answer in every app it reports (`CACHE-002`), with its file and
line: a read through a namespace import (`engine.styleCache`: write `engine.getStyleCache()`), a
re-export from an engine entry, and an import whose file imports `styleCache` of both entries, declares
the name again, has a `getStyleCache` of its own, exports the binding or reads it in a type
(`typeof styleCache`). For those, import `getStyleCache` and call it where the cache is used. A `.vue`
file is yours to change.

The cache is also typed as the engine's `Cache` in 0.5 (it was `UmberCache`, the cache `createCache`
makes). The members only `UmberCache` has - `key`,
`compat`, `inserted`, `sheet`, `insert`, and `registered` read by class name - no longer type-check on
it. The step reports each read of one (`CACHE-001`), with its file and line, and changes nothing more: read
what the engine's `Cache` has (`prefix` in place of `key`, `registered` as a map, with `get` and `has`,
`getRules(name)` for the rules of a class), or make the cache with `createCache` of the engine entry,
give it to `configure({ cache })`, and read that one, which is an `UmberCache`. It follows `styleCache`
from its import, renamed or through a namespace (`engine.styleCache`), in JavaScript and TypeScript
files; a copy in a variable of your own and a `.vue` file are yours to check.

With `compiled()` of the compiler among the plugins of `configure`, the engine makes the cache, and
`getStyleCache()` returns that one once `configure` has run; before it, the library's own. An app of 0.4
has no `compiled()`, so nothing changes for it until it adds one; call `getStyleCache()` where the cache
is used (in the render of a page), not once when a module loads, when it does.

What 0.5 changes with no change to your code - the UmberStyle version, `ThemeSyntax` declared once in
`@gild-ui/core/syntax` for the three markdown packages (each still exports it) - is not migrated and not
reported, and the new packages of the build-time compiler (`@gild-ui/vite-react` and `@gild-ui/vite-vue`, each
with `/runtime`) are yours to take up.

- **A source file that names `styleCache` and an engine entry and does not parse** (`PARSE`), left as
  it is: rewrite its `styleCache` by hand.

The step's folder, `src/migrate/steps/gild-ui-0.5.0/`, holds its fixtures: an app of the family on
0.4 with the registry, the MCP server and the command line, in each range style, an app of React and
Vue whose server renders read members of `styleCache`, a Vike app of React and Vue with each shape of
`styleCache` the step rewrites or reports, and one on 0.3 that takes the steps to 0.4.0
and 0.5.0 in one run.
