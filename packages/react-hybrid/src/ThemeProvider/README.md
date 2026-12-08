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
registers its themes), `defaults` and `children`. In development it warns about the problems of the
theme's `components` and about a palette colour it lacks.

## On the web

The outermost provider renders the theme given to `configure` while a page is served and hydrated, then
its own: the same HTML on the server and in the first render.

## On a phone

The provider renders its own theme from the first render, with the letter spacings in points (16 to an
`em`); a phone's binding reads the lengths of the theme as numbers.
