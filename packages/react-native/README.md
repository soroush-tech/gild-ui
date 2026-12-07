[![npm version](https://img.shields.io/npm/v/@gild-ui/react-native.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/react-native)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=react-native)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=react-native)
[![license](https://img.shields.io/npm/l/@gild-ui/react-native.svg?cacheSeconds=86400)](./LICENSE)

## Gild UI for **React Native**

The components of [`@gild-ui/react`](../react) with the same names, props, slots and themes, drawn
with the platform views of iOS and Android. A theme is real values on a phone: `space[2]` is `16`, a
color is its hex.

```sh
npm install @gild-ui/react-native @gild-ui/core
```

It needs `react` `^19.2.8` and `react-native` `>=0.76.0`.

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
    <ThemeProvider theme={themes.light}>
      <Flex p={3} gap={2}>
        <Typography variant="h1">Hello</Typography>
        <Button onClick={() => console.log('pressed')}>Press</Button>
      </Flex>
    </ThemeProvider>
  )
}
```

## What is in the first round

`ThemeProvider`, `useTheme`, `configure` (`@gild-ui/react-native/engine`), `View`, `Flex`,
`Typography`, `Button`, `TextInput` and `Modal`. Every other component of `@gild-ui/react` comes later.
Each component's README says what a phone does with each prop.

## Right to left

Opt in once, in `setup()`: `configure({ serverTheme: themes.light, plugins: [rtl()] })`, with `rtl` from `@gild-ui/react-native/engine`. `Direction` (`@gild-ui/react-native/Direction`) lays a subtree out in its direction at once; with the plugin, what the platform does not mirror (a `translateX`, the width of a shadow offset, `textAlign`) flips as well, and `dir({ ltr, rtl })` picks its side from the nearest `Direction`; `keep(value)` is the value itself. The plugin never flips layout: the platform does that under `direction`.

## How it maps the web's props

- **`aria-*` and `role`** go to the native element, which takes them from React Native 0.71 (`aria-label`,
  `aria-hidden`, `aria-busy`, `aria-disabled`, `aria-live`, ... and `role`). An attribute React Native
  has no form of (`aria-describedby`, `aria-controls`) is ignored by the platform.
- **`className` and `data-*`** are accepted and not passed on: a phone has no classes. `data-testid` is
  `testID`.
- **`onClick`** is `onPress`; a text input's `onChange` gets an event with `target.value`.
- **Lengths** in `px` and `rem` are numbers. `em` has no meaning on a phone: a letter spacing in `em`
  is read as 16 points an em, and any other `em` value is passed on as it is.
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
