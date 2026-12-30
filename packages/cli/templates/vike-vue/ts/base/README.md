# __TITLE__

A [Vike](https://vike.dev) app in [Vue](https://vuejs.org), on [Gild UI](https://gild-ui.soroush.design), rendered by [vike-vue](https://vike.dev/vike-vue):
<!-- @if isomorphic -->
prerendered at build time with its styles in the HTML, then moving between pages with no reload.
<!-- @else -->
every page rendered on the server, on each request, with its styles in the HTML, then moving between pages with no reload.
<!-- @endif -->

- `npm run dev` starts it, `npm run build` builds it, and `npm run preview` serves the build.
<!-- @if ssr -->
- `npm start` runs the server the build wrote, on `PORT` (3000 by default), on any Node host.
<!-- @endif -->
- `src/pages/` holds the pages: a folder per route, each with its `+Page.vue`.
- `src/pages/+Layout.vue` is the frame every page renders in, inside the app's providers, `src/theme/Providers.vue`.
- `src/theme/themes.ts` holds the light and the dark theme: make them your own.
- `src/components/SchemeSwitch.vue` switches the theme with `useSwitchTheme`; the browser keeps the
  choice, and the theme script that `src/pages/+headHtmlEnd.ts` puts in the head applies it before the first paint.
- `src/theme/setup.ts` configures the engine once, with the theme the app starts in; `src/pages/+onCreateGlobalContext.ts` runs it on the server and in the browser.
- `src/pages/+headHtmlEnd.ts` puts the styles each page uses in its HTML, with `extractPageStyles`.
- `src/theme/plugins.ts` installs the app's Vue plugins on each app vike-vue creates (`src/pages/+onCreateApp.ts`).
<!-- @if sample-data -->
- `src/pages/items/` lists the sample items of `src/data/items.ts`, with a page for each.
<!-- @if ssr -->
  Their `+data` hooks read the data on each request: make them fetch your own.
<!-- @else -->
  Their `+data` hooks read the data at build time: make them fetch your own.
<!-- @endif -->
<!-- @endif -->
<!-- @if !pinia -->
- `src/pages/index/Counter.vue` counts the presses of its button, in its own state.
<!-- @endif -->
<!-- @if tanstack-query -->
- [TanStack Query](https://tanstack.com/query): the query client is a plugin of `src/theme/plugins.ts`. The home page's `Greeting` reads `src/data/api.ts` with a query.
<!-- @endif -->
<!-- @if msw -->
- [msw](https://mswjs.io): `src/mocks/handlers.ts` is a mock API, which answers in the browser while `VITE_MSW` in `.env` is true; `src/pages/+onBeforeRenderClient.ts` starts it.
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
