# My App

An [Astro](https://astro.build) app on [Gild UI](https://gild-ui.soroush.design), whose parts are
[Vue](https://vuejs.org) components:
every page is rendered on the server, on each request, with its styles, and its header and home
page are Vue islands that hydrate in the browser.

- `npm run dev` starts it, `npm run build` builds it, and `npm run preview` serves the build.
- `npm start` runs the server the build wrote, on `HOST` and `PORT` (4321 by default), on any
  Node host.
- `src/pages/` holds the pages: an `.astro` file per route, which renders a component of
  `src/components/` in `src/layouts/Layout.astro`.
- Each component renders inside the app's providers, `src/theme/Providers.vue`: each Vue part of a
  page is an app of its own.
- `src/middleware.ts` puts the styles each page uses in its head, with `extractPageStyles`.
- `src/theme/themes.ts` holds the light and the dark theme: make them your own.
- `src/components/SchemeSwitch.vue` switches the theme with `useSwitchTheme`; the browser keeps the
  choice, and the theme script in `src/layouts/Layout.astro` applies it before the first paint.
- `src/theme/setup.ts` configures the engine once, with the theme the app starts in; the
  integration in `astro.config.mjs` runs it on the server and in the browser.
- `src/theme/plugins.ts` installs the app's Vue plugins on each Vue app (`src/vueApp.ts`, the
  `appEntrypoint` of `@astrojs/vue`).
- `src/pages/items/` lists the sample items of `src/data/items.ts`, with a page for each.
- [TanStack Query](https://tanstack.com/query): the query client is a plugin of `src/theme/plugins.ts`. The home page's `Greeting` reads `src/data/api.ts` with a query.
- [msw](https://mswjs.io): `src/mocks/handlers.ts` is a mock API, which answers in the browser while `PUBLIC_MSW` in `.env` is true.
- [Pinia](https://pinia.vuejs.org): `src/state/counter.ts` holds the home page's count, in a store; the store is a plugin of `src/theme/plugins.ts`.
- [VeeValidate](https://vee-validate.logaretm.com): `/form` is a form whose values it checks.
- [Vitest](https://vitest.dev) and [Vue Test Utils](https://test-utils.vuejs.org): `npm run test` runs `src/components/Home.test.ts`.

Fonts: the theme names Space Grotesk and JetBrains Mono, and does not load them. See
https://gild-ui.soroush.design/vue/
