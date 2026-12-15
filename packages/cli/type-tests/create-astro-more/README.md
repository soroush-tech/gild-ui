# My App

An [Astro](https://astro.build) app on [Gild UI](https://gild-ui.soroush.design):
every page is rendered on the server, on each request, with its styles, and its parts are
React islands that hydrate in the browser. Astro's client router moves between pages with no
reload: it fetches the next page's HTML from the server and swaps it in.

- `npm run dev` starts it, `npm run build` builds it, and `npm run preview` serves the build.
- `npm start` runs the server the build wrote, on `HOST` and `PORT` (4321 by default), on any
  Node host.
- `src/pages/` holds the pages: an `.astro` file per route, which renders a component of
  `src/components/` in `src/layouts/Layout.astro`.
- `src/components/Header.tsx` draws the header, inside the app's providers, which draw the base
  styles once a page.
- Each React part of a page is an island, a React root of its own: it renders inside
  `Island` (`src/theme/Island.tsx`). The islands share the theme the switch in the header
  chooses, which the browser keeps; `ThemeScript` in `src/layouts/Layout.astro` puts it on the
  page before its first paint.
- The home page's counter is an island of its own, which renders in the browser only
  (`client:only`), so the count it shows is the one in memory, not the build's.
- `src/layouts/Layout.astro` keeps Gild UI's styles as the client router moves
  between pages.
- `src/theme/themes.ts` holds the light and the dark theme: make them your own.
- `src/theme/setup.ts` configures the engine once, with the theme the app starts in; the integration in `astro.config.mjs` runs it in the browser, before the islands hydrate, and on the server.
- `src/pages/items/` lists the sample items of `src/data/items.ts`, with a page for each,
  read on each request: make them fetch your own.
- [SWR](https://swr.vercel.app): the home page's `Greeting` reads `src/data/api.ts` with SWR.
  The items pages start on the items they were rendered with, then fetch them again in the
  browser.
- [Redux Toolkit](https://redux-toolkit.js.org): `src/state/store.ts` holds the home page's
  count, in a slice of the store every island's `Island` provides.
- [Vitest](https://vitest.dev) and [Testing Library](https://testing-library.com): `npm run test`
  runs `src/components/Home.test.tsx`, which checks the title and the counter.

Fonts: the theme names Space Grotesk and JetBrains Mono, and does not load them. See
https://gild-ui.soroush.design/react/installation/#fonts
