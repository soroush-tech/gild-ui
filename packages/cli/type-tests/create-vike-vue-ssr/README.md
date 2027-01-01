# My App

A [Vike](https://vike.dev) app in [Vue](https://vuejs.org), on [Gild UI](https://gild-ui.soroush.design), rendered by [vike-vue](https://vike.dev/vike-vue):
every page rendered on the server, on each request, with its styles in the HTML, then moving between pages with no reload.

- `npm run dev` starts it, `npm run build` builds it, and `npm run preview` serves the build.
- `npm start` runs the server the build wrote, on `PORT` (3000 by default), on any Node host.
- `src/pages/` holds the pages: a folder per route, each with its `+Page.vue`.
- `src/pages/+Layout.vue` is the frame every page renders in, inside the app's providers, `src/theme/Providers.vue`.
- `src/theme/themes.ts` holds the light and the dark theme: make them your own.
- `src/components/SchemeSwitch.vue` switches the theme with `useSwitchTheme`; the browser keeps the
  choice, and the theme script that `src/pages/+headHtmlEnd.ts` puts in the head applies it before the first paint.
- `src/theme/setup.ts` configures the engine once, with the theme the app starts in; `src/pages/+onCreateGlobalContext.ts` runs it on the server and in the browser.
- `src/pages/+headHtmlEnd.ts` puts the styles each page uses in its HTML, with `extractPageStyles`.
- `src/theme/plugins.ts` installs the app's Vue plugins on each app vike-vue creates (`src/pages/+onCreateApp.ts`).
- `src/pages/items/` lists the sample items of `src/data/items.ts`, with a page for each.
  Their `+data` hooks read the data on each request: make them fetch your own.
- `src/pages/index/Counter.vue` counts the presses of its button, in its own state.
- [Vitest](https://vitest.dev) and [Vue Test Utils](https://test-utils.vuejs.org): `npm run test` runs `src/pages/index/Page.test.ts`, which checks the title and the counter.

Fonts: the theme names Space Grotesk and JetBrains Mono, and does not load them. See
https://gild-ui.soroush.design/vue/
