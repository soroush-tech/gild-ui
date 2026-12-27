# __TITLE__

A [Next.js](https://nextjs.org) app on [Gild UI](https://gild-ui.soroush.design), with the App Router:
every page a server component, prerendered at build time with its styles in the HTML, then moving
between pages with no reload.

- `npm run dev` starts it, `npm run build` builds it, and `npm start` runs the server the build wrote.
- `src/app/` holds the pages: a folder per route, each with its `page.tsx`.
- `src/app/layout.tsx` is the frame every page renders in, inside the app's providers. It imports
  `src/theme/setup.ts` first too, since the build prerenders the pages without `src/instrumentation.ts`.
- `src/theme/themes.ts` holds the light and the dark theme: make them your own.
- `src/components/SchemeSwitch.tsx` switches the theme with `useSwitchTheme`; the browser keeps the
  choice, and `ThemeScript` in `src/app/layout.tsx` puts it on the page before its first paint.
- `src/theme/setup.ts` configures the engine once, with the theme the app starts in;
  `src/instrumentation.ts` runs it on the server, `src/instrumentation-client.ts` in the browser.
- `src/theme/Providers.ts` is a client component: the themes hold functions, which cannot cross from
  the server, so the browser takes them from there.
- `StyleRegistry` of `@gild-ui/next`, in `src/app/layout.tsx`, writes the styles of each page with its
  HTML. `src/components/RouterLink.tsx` is Gild UI's `Link`, moving to a page with no reload.
<!-- @if sample-data -->
- `src/app/items/` lists the sample items of `src/data/items.ts`, with a page for each. They read the
  data at build time: make them fetch your own.
<!-- @endif -->
- `src/app/Counter.tsx` counts the presses of its button, in its own state: a client component the
  home page renders.
- [Vitest](https://vitest.dev) and [Testing Library](https://testing-library.com): `npm run test` runs `src/app/page.test.tsx`, which checks the title and the counter.

Fonts: the theme names Space Grotesk and JetBrains Mono, and does not load them. See
https://gild-ui.soroush.design/react/installation/#fonts
