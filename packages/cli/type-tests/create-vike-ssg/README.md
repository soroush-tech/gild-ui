# My App

A [Vike](https://vike.dev) app on [Gild UI](https://gild-ui.soroush.design):
every page prerendered to HTML at build time, with its styles, and no JavaScript in the browser.

- `npm run dev` starts it, `npm run build` builds it, and `npm run preview` serves the build.
- `src/pages/` holds the pages: a folder per route, each with its `+Page`.
- `src/pages/+Layout.tsx` is the frame every page renders in, inside the app's providers.
- `src/theme/themes.ts` holds the light and the dark theme: make them your own.
- `src/theme/setup.ts` configures the engine once, with the theme the app starts in; `src/pages/+onCreateGlobalContext.ts` runs it on the server and in the browser.
- In `src/pages/`, `+onRenderHtml` renders the pages to HTML, with the styles each page uses.
- `src/pages/items/` lists the sample items of `src/data/items.ts`, with a page for each.
  Their `+data` hooks read the data at build time: make them fetch your own.
- [Vitest](https://vitest.dev) and [Testing Library](https://testing-library.com): `npm run test` runs `src/pages/index/Page.test.tsx`, which checks the title.

Fonts: the theme names Space Grotesk and JetBrains Mono, and does not load them. See
https://gild-ui.soroush.design/react/installation/#fonts
