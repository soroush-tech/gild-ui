# ThemeProvider

The theme of its subtree, on the web and on a phone: one of the app's themes, with `defaults` merged in.
Client component.

```tsx
import { ThemeProvider } from '@gild-ui/react-hybrid/ThemeProvider'

;<ThemeProvider theme={themes.light} defaults={{ size: 'lg' }}>
  <App />
</ThemeProvider>
```

The props of the [web's provider](../../../react/src/theme/README.md): `theme` (required once the app
registers its themes), `defaults`, `isRoot` and `children`, or every theme of the app with `themes`, `defaultTheme`,
`switchKey`, `colorSchemes`, `system`, `attribute` and `storageKey`, switched by
[`useSwitchTheme`](../useSwitchTheme/README.md). In development it warns about the problems of each
theme's `components` and about a palette colour one lacks.

## On the web

Given one theme, the outermost provider renders the theme given to `configure` while a page is served and
hydrated, then its own: the same HTML on the server and in the first render. Given `themes`, every theme
is in the page's CSS and the switch writes the name on `<html>`, which
[`ThemeScript`](../ThemeScript/README.md) sets before the first paint.

With `isRoot` the provider renders no element, no class and no rule: the app puts `themeClass(theme)`
(exported by `@gild-ui/react-hybrid`) on an element above it, usually `<html>`, which declares the theme,
and the theme still reaches the components below. Without it the outermost provider declares its theme on
`:root`. A phone takes `isRoot` and ignores it (`themeClass` gives `''` there).

## On a phone

The provider renders its own theme (given `themes`, the one of the chosen name) from the first render; a
phone's binding reads the lengths of the theme as numbers, and a letter spacing in `em` against the font
size of the text, as the browser does.
