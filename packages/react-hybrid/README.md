[![npm version](https://img.shields.io/npm/v/@gild-ui/react-hybrid.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/react-hybrid)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=react-hybrid)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=react-hybrid)
[![license](https://img.shields.io/npm/l/@gild-ui/react-hybrid.svg?cacheSeconds=86400)](./LICENSE)

## Gild UI for **the web and React Native, from one source**

The components of [`@gild-ui/react`](../react) with the same names, props, slots and themes, written once:
an app imports `@gild-ui/react-hybrid/View` in a screen that runs on the web and on iOS and Android, and its
bundler picks the build of the platform. On the web a component is the element `@gild-ui/react` renders; on
a phone it is the platform's view, text or pressable.

```sh
npm install @gild-ui/react-hybrid @gild-ui/core
```

In an app of React Native or Expo that builds for the web too, `npx @gild-ui/cli init` installs both and
writes the themes, the providers and the setup; `npx @gild-ui/cli migrate` moves an app to the latest
version ([command line](https://gild-ui.soroush.design/cli/)).

It needs `react` `^19.2.8`, `react-native` `>=0.79.0` on a phone (its bundler then reads the `react-native`
condition of a package's `exports`, which picks the build), and `react-dom` `^19.2.8` on the web. Both are
optional peers: an app for the web alone installs no `react-native`, and type-checks without it. A build
with the `react-native` condition checks the `native` part of a style against the platform's types; one
without it leaves that part unchecked.

```tsx
// theme/themes.ts - the same file as for @gild-ui/react
import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'

export const themes = defineThemes({
  light: createTheme(lightTheme, {}),
  dark: createTheme(darkTheme, {}),
})

// Needed once your themes add keys (a `brand` color, a size, component looks in `components`).
declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}
```

```tsx
// setup.ts - run once, before the first render, on both platforms
import { configure } from '@gild-ui/react-hybrid/engine'
import { themes } from './theme/themes'

export const setup = () => configure({ serverTheme: themes.light })
```

```tsx
// Screen.tsx - one screen for the web and a phone
import { ThemeProvider } from '@gild-ui/react-hybrid/ThemeProvider'
import { Flex } from '@gild-ui/react-hybrid/Flex'
import { Typography } from '@gild-ui/react-hybrid/Typography'
import { View } from '@gild-ui/react-hybrid/View'
import { themes } from './theme/themes'

export function Screen() {
  return (
    <ThemeProvider themes={themes} defaultTheme="system">
      <Flex p={3} gap={2}>
        <Typography variant="h1">Hello</Typography>
        <View bg="paper" p={2} borderRadius="md">
          One source, two platforms.
        </View>
      </Flex>
    </ThemeProvider>
  )
}
```

## Several themes and a switch

`ThemeProvider` takes one theme (`theme`), or every theme of the app (`themes`, with `defaultTheme`), and
`useSwitchTheme()` returns `[name, setTheme]`, as in `@gild-ui/react`. On the web the switch changes CSS
variables only, keeps the choice in `localStorage`, and `ThemeScript` in the head of a served page puts it
on `<html>` before the first paint; on a phone the choice is kept in memory, every component below the
provider renders again with the theme, and `ThemeScript` renders nothing. See
[`useSwitchTheme`](src/useSwitchTheme/README.md), [`ThemeScript`](src/ThemeScript/README.md) and
[Several themes and a switch](../react/docs/theming.md#several-themes-and-a-switch).

## What is in it

`ThemeProvider`, `useTheme`, `useSwitchTheme`, `ThemeScript`, `when`, `whenScheme`, `useDefaultProps`,
`useMediaQuery`, `styled` (`@gild-ui/react-hybrid/styled`), `StyleSheet`, `css`, `apply`, `at`, `keyframes`, `Global`,
`Direction`, `configure` and `globalStyles` (`@gild-ui/react-hybrid/engine`), `animated`
(`@gild-ui/react-hybrid/animated`), the builders and hooks of motion with `keyframes`
([`@gild-ui/react-hybrid/motion`](src/motion/README.md)), and the components, each an entry point of its own with the props of
`@gild-ui/react` ([#266](https://github.com/soroush-tech/gild-ui/issues/266)):
[`Accordion`](src/Accordion/README.md), [`Alert`](src/Alert/README.md),
[`AppBar`](src/AppBar/README.md), [`Autocomplete`](src/Autocomplete/README.md),
[`Avatar`](src/Avatar/README.md), [`Backdrop`](src/Backdrop/README.md), [`Badge`](src/Badge/README.md),
[`Breadcrumbs`](src/Breadcrumbs/README.md), [`Button`](src/Button/README.md),
[`ButtonGroup`](src/ButtonGroup/README.md), [`Card`](src/Card/README.md),
[`Checkbox`](src/Checkbox/README.md), [`Chip`](src/Chip/README.md),
[`CircularProgress`](src/CircularProgress/README.md), [`Collapse`](src/Collapse/README.md),
[`Drawer`](src/Drawer/README.md), [`Fab`](src/Fab/README.md), [`FabMenu`](src/FabMenu/README.md),
[`Fade`](src/Fade/README.md), [`Flex`](src/Flex/README.md), [`FocusTrap`](src/FocusTrap/README.md),
[`Form`](src/Form/README.md), [`FormControl`](src/FormControl/README.md),
[`FormHelperText`](src/FormHelperText/README.md), [`FormLabel`](src/FormLabel/README.md),
[`Grid`](src/Grid/README.md), [`Grow`](src/Grow/README.md), [`Icon`](src/Icon/README.md),
[`Image`](src/Image/README.md), [`LinearProgress`](src/LinearProgress/README.md),
[`Link`](src/Link/README.md), [`Menu`](src/Menu/README.md), [`MenuItem`](src/MenuItem/README.md),
[`Modal`](src/Modal/README.md), [`NativeSelect`](src/NativeSelect/README.md),
[`NavTree`](src/NavTree/README.md), [`NumberInput`](src/NumberInput/README.md),
[`Pagination`](src/Pagination/README.md), [`Paper`](src/Paper/README.md), [`Popover`](src/Popover/README.md),
[`Portal`](src/Portal/README.md), [`Pressable`](src/Pressable/README.md), [`Quote`](src/Quote/README.md),
[`Radio`](src/Radio/README.md), [`RangeInput`](src/RangeInput/README.md), [`Rating`](src/Rating/README.md),
[`ScrollArea`](src/ScrollArea/README.md), [`Select`](src/Select/README.md),
[`Sidebar`](src/Sidebar/README.md), [`Skeleton`](src/Skeleton/README.md), [`Slide`](src/Slide/README.md),
[`Snackbar`](src/Snackbar/README.md), [`Switch`](src/Switch/README.md), [`Table`](src/Table/README.md),
[`Tabs`](src/Tabs/README.md), [`TextInput`](src/TextInput/README.md),
[`ToggleButton`](src/ToggleButton/README.md), [`Tooltip`](src/Tooltip/README.md),
[`TransferList`](src/TransferList/README.md), [`Typography`](src/Typography/README.md),
[`View`](src/View/README.md) and [`Zoom`](src/Zoom/README.md). Each README has a section **On a phone**: what
a phone does with each prop.

## Styles for both platforms

A style written for this package says what both platforms draw at its top level, and what one platform
alone draws in its `web` or `native` part. Anything else is a type error: `display: 'grid'` or a selector
(`'&:hover'`) belongs in `web`, `elevation` in `native`.

```tsx
import { StyleSheet } from '@gild-ui/react-hybrid'

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 8,
    web: { boxShadow: '0 1px 2px rgb(0 0 0 / 0.2)' },
    native: { elevation: 2 },
  },
})
```

A style function gets the theme with its lengths as numbers (`StyleTheme`): a number on a phone, the
CSS variable of the token on the web. Compute on a token with `multiply`, `add`, `subtract`, `divide` and
`negate` of the engine, never with `*` or a string. `useTheme()` gives the real values of the nearest
provider: `'8px'` on the web, `8` on a phone. A theme writes its lengths with `px()` and `rem()` of
`@gild-ui/core/theme` (`radii: { md: px(10) }`), the text of the web and a number on a phone; the root
exports the same helpers for a style (`padding: px(12)`). See
[Lengths](../react/docs/theming.md#lengths-px-and-rem).

`at(key, style)` writes a key made at run time, such as a media query from `theme.breakpoints`, in the
`web` part of a style. `apply(...entries)` gives the props that put entries on a component: `{ className }`
on the web, `{ style: [...] }` on a phone. An entry of a function sheet is read with `useStyle` first.

```tsx
import { StyleSheet, apply, at, useStyle } from '@gild-ui/react-hybrid'
import { View } from '@gild-ui/react-hybrid/View'

const sheet = StyleSheet.create((theme) => ({
  card: { web: { ...at(`@media (width >= ${theme.breakpoints.md})`, { columnGap: 20 }) } },
}))

function Card() {
  return <View {...apply(useStyle(sheet).card)} />
}
```

Reading `entry.className` gives the same class on the web, but `apply` is the API: it gives a phone its
style list too. A class name passed as text from a server component to a client component carries no rule.

## Right to left

`configure({ serverTheme: themes.light, plugins: [rtl()] })`, with `rtl` from
`@gild-ui/react-hybrid/engine`, mirrors the app on both platforms. `Direction`
(`@gild-ui/react-hybrid/Direction`) lays a subtree out in its direction.

## The input memo

`configure({ serverTheme: themes.light, hasInputMemo: true })` has a styled component keep what its style
functions gave for the props they read and the theme, and skip them for the same props, on both platforms.
Off by default. A component of the app's whose functions read anything besides their props and the theme
turns it off for itself, `styled(tag, { inputMemo: false })` ([docs](../react/docs/engine.md#configure)).

The web's cache remembers the class of a style by its contents (the style memo), on by default;
`configure({ serverTheme: themes.light, hasStyleMemo: false })` turns it off. A phone has no style cache, and
ignores the option.

## Animation

On the web a transition runs with CSS. On a phone it runs through `react-native-reanimated`, which is
optional: install it with `react-native-worklets`, and give the driver to `configure` in the setup module of
the phone.

```sh
npm install react-native-reanimated react-native-worklets
```

```tsx
import { animated } from '@gild-ui/react-hybrid/animated'
import { configure } from '@gild-ui/react-hybrid/engine'

configure({ serverTheme: themes.light, animated })
```

`animated` is `undefined` on the web, so the same setup module runs there and loads no library.

## Not yet

- Server rendering on the web: the components are client components, and the package has no style
  extraction or cache provider for a server yet. `@gild-ui/react` has them.
- `LayoutProvider` of `@gild-ui/react` has no hybrid form yet.

## Release notes

What changed in each version is on [the releases page](https://gild-ui.soroush.design/react-hybrid/releases/) and in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/react-hybrid/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/react-hybrid/release-notes/`.

## License

MIT
