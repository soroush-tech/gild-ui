[![npm version](https://img.shields.io/npm/v/@gild-ui/react-native.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/react-native)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=react-native)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=react-native)
[![license](https://img.shields.io/npm/l/@gild-ui/react-native.svg?cacheSeconds=86400)](./LICENSE)

## Gild UI for **React Native**

The components of [`@gild-ui/react`](../react) with the same names, props, slots and themes, drawn
with the platform views of iOS and Android. A theme is real values on a phone: `space[2]` is `16`, a
color is its hex. A theme writes its lengths with `px()` and `rem()` of `@gild-ui/core/theme`
(`radii: { md: px(10) }`), which the phone reads as numbers: see
[Lengths](../react/docs/theming.md#lengths-px-and-rem).

```sh
npm install @gild-ui/react-native @gild-ui/core
```

It needs `react` `^19.2.8` and `react-native` `>=0.76.0`. `npx @gild-ui/cli migrate` moves an app to the
latest version of the family ([command line](https://gild-ui.soroush.design/cli/)). The web of an Expo
app (react-native-web) runs it as it is, with no change to Metro's config.

```tsx
// theme/themes.ts - the same file as on the web
import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'

export const themes = defineThemes({
  light: createTheme(lightTheme, {}),
  dark: createTheme(darkTheme, {}),
})

// Needed once your themes add keys (a `brand` color, a size, component looks in `components`);
// a theme that only changes values needs none. `init` and `create` write it for you.
declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}
```

The registration is the one of `@gild-ui/react`, on `@gild-ui/core/theme`:
[when the themes need a registration](../react/docs/theming.md#when-the-themes-need-a-registration).

```tsx
// App.tsx
import { configure } from '@gild-ui/react-native/engine'
import { ThemeProvider } from '@gild-ui/react-native/ThemeProvider'
import { Button } from '@gild-ui/react-native/Button'
import { Flex } from '@gild-ui/react-native/Flex'
import { Typography } from '@gild-ui/react-native/Typography'
import { themes } from './theme/themes'

configure({ serverTheme: themes.light })

export default function App() {
  return (
    <ThemeProvider themes={themes} defaultTheme="system">
      <Flex p={3} gap={2}>
        <Typography variant="h1">Hello</Typography>
        <Button onClick={() => console.log('pressed')}>Press</Button>
      </Flex>
    </ThemeProvider>
  )
}
```

## Several themes and a switch

`ThemeProvider` takes one theme (`theme`), or every theme of the app (`themes`, with `defaultTheme`), as
`@gild-ui/react`'s does. `useSwitchTheme()` returns `[name, setTheme]`; `setTheme('dark')` shows that theme,
and every component below the provider renders again with it. A phone keeps the choice in memory, so the
app starts on `defaultTheme` (`'system'` follows the platform's colour scheme while nothing is chosen), and
there is no page to paint before the app runs, so there is no `ThemeScript`. `when(name)` and
`whenScheme(scheme)` (from the root) are style keys for the theme or the colour scheme the provider shows.
`at(key, style)` writes such a key, or a media query from `theme.breakpoints`, in an object style, and
`apply(...entries)` puts entries on a view of your own: it returns `{ style: [...] }`, the entries that are
not falsy, merged as a styled component merges its own (the web's returns `{ className }`).

```tsx
import { StyleSheet, apply, at, useStyle } from '@gild-ui/react-native'
import { View } from 'react-native'

const sheet = StyleSheet.create((theme) => ({
  card: { padding: 8, ...at(`@media (width >= ${theme.breakpoints.md})`, { columnGap: 20 }) },
}))

function Card() {
  return <View {...apply(useStyle(sheet).card)} />
}
```

The props are those of the web's: [Several themes and a switch](../react/docs/theming.md#several-themes-and-a-switch).

## What is in it

`ThemeProvider`, `useTheme`, `useSwitchTheme`, `styled` (`@gild-ui/react-native/styled`), `configure`
(`@gild-ui/react-native/engine`), `animated` (`@gild-ui/react-native/animated`), motion
(`@gild-ui/react-native/motion`), and every component of
`@gild-ui/react`, with the same names, each an entry point of its own (`@gild-ui/react-native/Button`;
the `exports` of `package.json` list them), but `NativeSelect`, which has no phone form: its README
points at `Select`. Each component's README says what a phone does with each prop.

## Right to left

Opt in once, in `setup()`: `configure({ serverTheme: themes.light, plugins: [rtl()] })`, with `rtl` from `@gild-ui/react-native/engine`. `Direction` (`@gild-ui/react-native/Direction`) lays a subtree out in its direction at once; with the plugin, what the platform does not mirror (a `translateX`, the width of a shadow offset, `textAlign`) flips as well, and `dir({ ltr, rtl })` picks its side from the nearest `Direction`; `keep(value)` is the value itself. The plugin never flips layout: the platform does that under `direction`.

The input memo is opt-in: `configure({ serverTheme, hasInputMemo: true })` has a styled component keep the style its style functions gave for the props they read and the theme, and skip them for the same props. Gild UI's own style functions depend on their props and the theme alone; a component of the app's whose functions read anything else turns it off for itself, `styled(tag, { inputMemo: false })` ([docs](../react/docs/engine.md#configure)). In development the memo never answers: it checks the functions and warns once about one that read something else.

A phone has no style cache: `configure` accepts the web's `hasStyleMemo`, as it does `cache`, and ignores it.

## Animation

A transition or an animation in a style (`transition`, `animation`, the keys of `keyframes`) runs through
`react-native-reanimated`. It is optional: install it and `react-native-worklets`, and give the driver to
`configure`. Without them an app works, and a transition changes at once.

```sh
npm install react-native-reanimated react-native-worklets
```

```tsx
import { configure } from '@gild-ui/react-native/engine'
import { animated } from '@gild-ui/react-native/animated'

configure({ serverTheme: themes.light, animated })
```

The styles' motion and the hooks are `@gild-ui/react-native/motion`: `keyframes` with `animation()`, `transition()`, the easings and `spring()`, and the hooks of a phone (`useMotionValue`, `useSpringValue`, `useInView`, `useScrollProgress`, ...), which need the two libraries above. Animate `transform` and `opacity` only ([its page](./src/motion/README.md)).

## Drawing

`Icon` and `CircularProgress` draw with `react-native-svg`, an optional peer: an app that imports either
installs it. An app that imports neither needs nothing.

```sh
npm install react-native-svg
```

## Your own styled components

`styled` (from `@gild-ui/react-native`, or `@gild-ui/react-native/styled`) is the one of `@gild-ui/react`,
over the platform views: `styled('div')` is a `View`, `styled('span')` a `Text`, and a component of this
package keeps its own props. A root that passes `name` is styled by the theme's `components[name]`, its
`styleOverrides` by `slot` and its `variants`, after its own styles:

```tsx
import { styled } from '@gild-ui/react-native'
import { View } from '@gild-ui/react-native/View'

const Card = styled(View, { name: 'Card' })({ borderRadius: 8 })
```

## How it maps the web's props

- **`aria-*` and `role`** go to the native element, which takes them from React Native 0.71 (`aria-label`,
  `aria-hidden`, `aria-busy`, `aria-disabled`, `aria-live`, ... and `role`). An attribute React Native
  has no form of (`aria-describedby`, `aria-controls`) is ignored by the platform.
- **`className`** is accepted and not passed on: a phone has no classes. **`data-*`** is the element's
  `dataSet`, which the web build of an app (Expo's, over react-native-web) writes as `data-*` attributes
  and a native view ignores. `data-testid` is `testID`.
- **`onClick`** is `onPress`; a text input's `onChange` gets an event with `target.value`.
- **Lengths** in `px` and `rem` are numbers. A length in `em` in the style of a component (a letter
  spacing of the theme, `em(0.5)`) is a share of its font size, as on the web, else of the text size above
  it, else 16 points; an entry of `StyleSheet.create`, `css()` or `useStyle` takes no `em`.
- **`style`** takes entries of the `StyleSheet` of this package (style objects), not web ones; it is the one
  member of a component's props whose type differs from the web's.

## Run the example

`apps/native-example` is an Expo app with one screen that uses all six components and the switch between
two themes. From the repository root:

```sh
pnpm --filter @gild-ui/react-native build
pnpm --filter @soroush.design/native-example web       # the browser
pnpm --filter @soroush.design/native-example start     # then scan the QR code with Expo Go
```

`ios` and `android` start the simulators.

## Release notes

What changed in each version is on [the releases page](https://gild-ui.soroush.design/react-native/releases/) and in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/react-native/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/react-native/release-notes/`.
