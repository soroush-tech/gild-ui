# __TITLE__

A single-page app in [Vue](https://vuejs.org), on [Vue Router](https://router.vuejs.org) and
[Gild UI](https://gild-ui.soroush.design): the browser renders each page, and moves between them
with no reload.

- `npm run dev` starts it, `npm run build` builds it, and `npm run preview` serves the build.
- `dist/` is static files: any host serves it, once it answers every path with `index.html`, so the
  router shows the page a URL names.
- `src/router.ts` lists the pages by path, and `src/main.ts` mounts the app in `index.html`.
- `src/pages/` holds the pages, and `src/App.vue` is the frame every page renders in, inside the
  app's providers, `src/theme/Providers.vue`. `src/components/RouterLink.vue` is Gild UI's `Link`,
  moving to a page with no reload.
- `src/theme/themes.ts` holds the light and the dark theme: make them your own.
- `src/components/SchemeSwitch.vue` switches the theme with `useSwitchTheme`; the browser keeps the
  choice, and the app shows it as it starts.
- `src/theme/setup.ts` configures the engine once, with the theme the app starts in; `src/main.ts` imports it first, before any other module.
- `src/theme/plugins.ts` installs the app's Vue plugins on the app `src/main.ts` creates.
<!-- @if sample-data && tanstack-query -->
- `src/pages/items/` lists the sample items of `src/data/items.ts`, and `src/pages/item/` shows one: both read them through `src/data/api.ts`.
<!-- @elif sample-data -->
- `src/pages/items/` lists the sample items of `src/data/items.ts`, and `src/pages/item/` shows one. Make them fetch your own.
<!-- @endif -->
<!-- @if !pinia -->
- `src/pages/index/Counter.vue` counts the presses of its button, in its own state.
<!-- @endif -->
<!-- @if tanstack-query -->
- [TanStack Query](https://tanstack.com/query): the query client is a plugin of `src/theme/plugins.ts`. The home page's `Greeting` reads `src/data/api.ts` with a query.
<!-- @endif -->
<!-- @if msw -->
- [msw](https://mswjs.io): `src/mocks/handlers.ts` is a mock API, which answers in the browser while `VITE_MSW` in `.env` is true; `src/main.ts` starts it before the app.
<!-- @endif -->
<!-- @if pinia -->
- [Pinia](https://pinia.vuejs.org): `src/state/counter.ts` holds the home page's count, in a store; the store is a plugin of `src/theme/plugins.ts`.
<!-- @endif -->
<!-- @if vee-validate -->
- [VeeValidate](https://vee-validate.logaretm.com): `/form` is a form whose values it checks.
<!-- @endif -->
<!-- @if msw -->
- [Vitest](https://vitest.dev) and [Vue Test Utils](https://test-utils.vuejs.org): `npm run test` runs `src/pages/index/Page.test.ts`, which checks the title, the counter and the greeting, which msw's Node server, `src/mocks/server.ts`, answers.
<!-- @else -->
- [Vitest](https://vitest.dev) and [Vue Test Utils](https://test-utils.vuejs.org): `npm run test` runs `src/pages/index/Page.test.ts`, which checks the title and the counter.
<!-- @endif -->

Fonts: the theme names Space Grotesk and JetBrains Mono, and does not load them. See
https://gild-ui.soroush.design/vue/
