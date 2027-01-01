# My App

An [Astro](https://astro.build) app on [Gild UI](https://gild-ui.soroush.design), whose parts are
[Vue](https://vuejs.org) components:
every page is HTML from the build, with its styles, and no JavaScript in the browser: its Vue
parts render at build time only.

- `npm run dev` starts it, `npm run build` builds it, and `npm run preview` serves the build.
- `src/pages/` holds the pages: an `.astro` file per route, which renders a component of
  `src/components/` in `src/layouts/Layout.astro`.
- Each component renders inside the app's providers, `src/theme/Providers.vue`: each Vue part of a
  page is an app of its own.
- `src/middleware.ts` puts the styles each page uses in its head, with `extractPageStyles`.
- `src/theme/themes.ts` holds the light and the dark theme: make them your own.
- `src/theme/setup.ts` configures the engine once, with the theme the app starts in; the
  integration in `astro.config.mjs` runs it on the server and in the browser.
- `src/theme/plugins.ts` installs the app's Vue plugins on each Vue app (`src/vueApp.ts`, the
  `appEntrypoint` of `@astrojs/vue`).
- `src/pages/items/` lists the sample items of `src/data/items.ts`, with a page for each.
- [Vitest](https://vitest.dev) and [Vue Test Utils](https://test-utils.vuejs.org): `npm run test` runs `src/components/Home.test.ts`.

Fonts: the theme names Space Grotesk and JetBrains Mono, and does not load them. See
https://gild-ui.soroush.design/vue/
