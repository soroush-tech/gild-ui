# My App

A [Nuxt](https://nuxt.com) app on [Gild UI](https://gild-ui.soroush.design): every page rendered on the server, on each request, with its styles in the HTML, then moving between pages with no reload.

- `npm run dev` starts it, `npm run build` builds it, and `npm start` runs the server the build wrote, on `PORT` (3000 by default), on any Node host.
- `app/pages/` holds the pages: a file per route.
- `app/app.vue` is the frame every page renders in, inside the app's providers, `app/theme/Providers.vue`; `app/error.vue` is the page of a path with no page.
- `app/theme/themes.ts` holds the light and the dark theme: make them your own.
- `app/components/SchemeSwitch.vue` switches the theme with `useSwitchTheme`; the browser keeps the
  choice, and the theme script that Gild UI's module puts in the head applies it before the first paint.
- `nuxt.config.ts` adds Gild UI's module, `@gild-ui/nuxt`, which puts the styles each page uses in its HTML and runs `app/theme/setup.ts`, which configures the engine once, with the theme the app starts in, on the server and in the browser.
- `app/theme/plugins.ts` installs the app's Vue plugins on each app Nuxt creates (`app/plugins/gild.ts`).
- `app/pages/items/` lists the sample items of `app/data/items.ts`, with a page for each: make them fetch your own data.
- `app/components/Counter.vue` counts the presses of its button, in its own state.
- [Vitest](https://vitest.dev) and [Vue Test Utils](https://test-utils.vuejs.org): `npm run test` runs `app/components/Home.test.ts`, which checks the title and the counter.

Fonts: the theme names Space Grotesk and JetBrains Mono, and does not load them. See
https://gild-ui.soroush.design/vue/nuxt/
