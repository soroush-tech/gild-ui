# __TITLE__

A [Nuxt](https://nuxt.com) app on [Gild UI](https://gild-ui.soroush.design): every page rendered on the server, on each request, with its styles in the HTML, then moving between pages with no reload.

- `npm run dev` starts it, `npm run build` builds it, and `npm start` runs the server the build wrote, on `PORT` (3000 by default), on any Node host.
- `app/pages/` holds the pages: a file per route.
- `app/app.vue` is the frame every page renders in, inside the app's providers, `app/theme/Providers.vue`; `app/error.vue` is the page of a path with no page.
- `app/theme/themes.ts` holds the light and the dark theme: make them your own.
- `app/components/SchemeSwitch.vue` switches the theme with `useSwitchTheme`; the browser keeps the
  choice, and the theme script that Gild UI's module puts in the head applies it before the first paint.
- `nuxt.config.ts` adds Gild UI's module, `@gild-ui/nuxt`, which puts the styles each page uses in its HTML and runs `app/theme/setup.ts`, which configures the engine once, with the theme the app starts in, on the server and in the browser.
- `app/theme/plugins.ts` installs the app's Vue plugins on each app Nuxt creates (`app/plugins/gild.ts`).
<!-- @if sample-data -->
- `app/pages/items/` lists the sample items of `app/data/items.ts`, with a page for each: make them fetch your own data.
<!-- @endif -->
<!-- @if !pinia -->
- `app/components/Counter.vue` counts the presses of its button, in its own state.
<!-- @endif -->
<!-- @if tanstack-query -->
- [TanStack Query](https://tanstack.com/query): the query client is a plugin of `app/theme/plugins.ts`. The home page's `Greeting` reads `app/data/api.ts` with a query.
<!-- @endif -->
<!-- @if msw -->
- [msw](https://mswjs.io): `app/mocks/handlers.ts` is a mock API, which answers in the browser while `VITE_MSW` in `.env` is true; `app/plugins/msw.client.ts` starts it, and `npm run dev` and `npm run build` copy its worker into `public/` first.
<!-- @endif -->
<!-- @if pinia -->
- [Pinia](https://pinia.vuejs.org): `app/state/counter.ts` holds the home page's count, in a store; the store is a plugin of `app/theme/plugins.ts`.
<!-- @endif -->
<!-- @if vee-validate -->
- [VeeValidate](https://vee-validate.logaretm.com): `/form` is a form whose values it checks.
<!-- @endif -->
<!-- @if msw -->
- [Vitest](https://vitest.dev) and [Vue Test Utils](https://test-utils.vuejs.org): `npm run test` runs `app/components/Home.test.ts`, which checks the title, the counter and the greeting, which msw's Node server, `app/mocks/server.ts`, answers.
<!-- @else -->
- [Vitest](https://vitest.dev) and [Vue Test Utils](https://test-utils.vuejs.org): `npm run test` runs `app/components/Home.test.ts`, which checks the title and the counter.
<!-- @endif -->

Fonts: the theme names Space Grotesk and JetBrains Mono, and does not load them. See
https://gild-ui.soroush.design/vue/nuxt/
