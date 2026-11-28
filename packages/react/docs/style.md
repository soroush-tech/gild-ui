# Styling and overriding

There are four ways to change how a component looks. They do different jobs, and each is typed to what actually works, so a wrong one fails at compile time.

| Way                                    | For                                                                        | Takes                                                                                          |
| -------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Style props (`mt`, `color`, `bg`, ...) | Customising within the design: spacing, colour, size of one instance       | Theme values only, typed from your registered theme                                            |
| `StyleSheet.create` and `style`        | Overriding the CSS of one instance, or of one slot of it                   | Entries of a sheet, or lists of them. Never a plain object                                     |
| `styled(Component)`                    | A new component that is the old one with other styles, used in many places | Style objects and functions of the theme and the props                                         |
| The theme's `components`               | One change for every instance of a component in the app                    | `defaultProps`, `styleOverrides` per slot, `variants`: see [customization](./customization.md) |

## Style props

Components take the style props of the design system: `m`, `p`, `width`, `color`, `bg`, `borderRadius` and the others. Their values are keys of the registered theme (`color="primary"`, `p={2}`), so they follow a theme change and cannot name a value the theme does not have. Use them first: they are the customisation the design allows.

## `StyleSheet.create` and the `style` prop

The `style` prop of every component overrides its CSS. It takes an entry of `StyleSheet.create` (or a handle of a sheet of the theme, below), or a list of them with `false`, `null` and `undefined` for a condition that is off. A plain object is a type error: `style={{ padding: 12 }}` does not compile. No `style` attribute is rendered: the entries are merged, in order, into one class that is in a later cascade layer than the component's own styles, so it wins over them, nested `:hover` rules included, and only for what it sets.

```tsx
import { StyleSheet } from '@gild-ui/react'
import { Button } from '@gild-ui/react/Button'

const overrides = StyleSheet.create({
  danger: { backgroundColor: 'firebrick', borderRadius: 0 },
  dangerHover: { '&:hover': { backgroundColor: 'darkred' } },
})

function DeleteButton({ isArmed }: { isArmed: boolean }) {
  return <Button style={[overrides.danger, isArmed && overrides.dangerHover]}>Delete</Button>
}
```

Make a sheet once, at module level. An object sheet gives its entries at once, with no hook; it has no theme, so it cannot use tokens, only plain values. A style that reads the theme is a function sheet, and each name of it is a handle that the `style` prop resolves with the theme it renders under (the nearest `ThemeProvider`), with no hook:

```tsx
import { StyleSheet } from '@gild-ui/react'

const themed = StyleSheet.create((theme) => ({
  card: { padding: theme.space[2], borderRadius: theme.radii.md },
}))

function Panel() {
  return <Paper style={themed.card}>...</Paper>
}
```

The class and the rules are those of `useStyle(themed).card` under the same provider. A handle goes where an entry goes: alone, in a list, with `false`, `null` and `undefined`. It goes only to the `style` of a component of the library (or of your own `styled` components): given to `apply`, `css()`, the style of `styled` or `Global`, or to a plain element, it throws a `TypeError`, because no theme is known there.

`useStyle` (`@gild-ui/react/useStyle` and the root) is for what a handle cannot do: it reads the entries of a sheet under the nearest provider, for a plain element (`apply(useStyle(themed).card)`), for code that reads an entry, or for something that is not a styled component. Given a function sheet it returns one entry for each name, for the theme in use; given an object sheet it returns the same entries. An entry is opaque: pass it on, do not read it. The root also exports the types `StyleOverride` (what `style` takes: the engine's `SheetStyleProp`), `SlotOverride` (what a slot takes) and `SlotProps<Slot>`.

### A style stays on its side of a server component

In a framework with server components, a style does not cross from a server component to a client component: an entry, a handle or a class name given to a client component as a prop arrives without its CSS, and the element is unstyled (in development a styled client component warns once for each key). Most interactive components of the library (`Button`, `Tabs`, ...) are client components, so `<Button style={sheet.danger}>` written in a server component is unstyled; write it in a client component that imports the sheet, and let the server component pass a plain value (a string) to choose the style.

### A value that changes on every render

A style entry is made once, so a number that follows a drag or a measure does not belong in a sheet. Give it as a style prop of the component where one exists (`width={...}`), or keep it in a live value: `useStyleValue(initial, unit)` gives the value and a setter. In a style the value is a reference to a CSS variable, so the class is the same for every value and the setter changes the variable without a render. `css()` turns a style that holds it into an entry:

```tsx
import { css, useStyleValue } from '@gild-ui/react'
import { useMemo } from 'react'

function Thumb() {
  const [left, setLeft] = useStyleValue(10, '%')
  const style = useMemo(() => css({ left: `${left}` }), [left])
  return <Paper style={style} onPointerMove={(event) => setLeft(event.clientX / 4)} />
}
```

`-${value}` and `${color}1F` are not valid for a token or a live value: use `negate(value)` and `alpha(color, opacity)` from the root.

## Slots

A component with parts a theme can style (`<Name>Slot` in its folder) takes `slotProps`, keyed by exactly those slot names. Each slot takes a `style` (as above), a `className`, and `data-*` and `aria-*` attributes, and nothing else: what a component controls (its handlers, its `ref`, its `id`) is not open to a slot. A slot's `style` is merged after the slot's own styles and the theme's, so it wins.

```tsx
<Tooltip
  title="Saved"
  hasArrow
  slotProps={{ arrow: { style: overrides.danger }, root: { 'data-mark': 'saved' } }}
>
  <Button>Save</Button>
</Tooltip>
```

The slots of every component are on its Specs page, from the catalog. The slot `root` is the component's root element, the one the `style` prop reaches: `slotProps.root.style` and `style` are the same channel, and when both are given `style` is merged after `slotProps.root.style`, so it wins. Class names of both are joined.

## `styled(Component)`

To use one restyled component in many places, wrap it once. The style objects and the functions of the theme and the props are the ones of `styled`:

```tsx
import { styled } from '@gild-ui/react'
import { Button } from '@gild-ui/react/Button'

const DangerButton = styled(Button)(({ theme }) => ({
  backgroundColor: theme.palette.error.main,
}))
```

## The theme's `components`

One change for every instance, set once for the app: see [customization](./customization.md).

## Values in a style

Write these with the functions of the package, not by joining text: a theme token is a reference to a CSS variable, and a hex digit, a minus or a unit glued after it is not valid CSS.

```tsx
import { alpha, negate, styled } from '@gild-ui/react'

const Tint = styled('div')(({ theme }) => ({
  // A colour at an opacity: `alpha(color, opacity)`, opacity from 0 to 1. Not `${color}1F`.
  backgroundColor: alpha(theme.palette.primary.main, 0.12),
  // A negative length: `negate(length)`. Not `-${length}`.
  marginLeft: negate(theme.space[2]),
}))
```

`alpha()` is written as `color-mix()`.

## Class components

`useStyle` and `useTheme` are hooks, so a class component cannot call them. `withStyle`, `withStyles` and `withTheme` are their twins for a class (`@gild-ui/react/withStyle`, `/withStyles`, `/withTheme`). `withTheme(Component)` gives the component the active theme as its `theme` prop, typed as the theme the app registered. `withStyle(sheet)(Component)` gives it the entries of a sheet as its `styles` prop, as `useStyle(sheet)` does: `styles.card` goes to `style`, and a component whose `styles` names an entry the sheet does not have is a type error. `withStyles(style)(Component)` is the one-entry form, kept from 2.2.0: the component gets one `styles` prop, an entry, to pass on as `style` to any component of the library. `style` is a `{ getStyles(theme) }` factory, which reads the theme of the nearest `ThemeProvider`, or a plain style object. The sheet is made once, when `withStyles` is called.

```tsx
import { Component } from 'react'
import { withStyles, type StyleOverride } from '@gild-ui/react'
import type { Theme } from '@gild-ui/core/theme'
import { Paper } from '@gild-ui/react/Paper'

const card = { getStyles: (theme: Theme) => ({ padding: theme.space[2] }) }

class Panel extends Component<{ styles: StyleOverride }> {
  render() {
    return <Paper style={this.props.styles}>...</Paper>
  }
}

export default withStyles<object>(card)(Panel)
```

An entry is opaque, as `useStyle`'s: pass it on, do not read or spread it. `withStyle` is `withStyles` with a sheet of your own:

```tsx
import { Component } from 'react'
import { StyleSheet, withStyle, type StyleOverride } from '@gild-ui/react'
import { Paper } from '@gild-ui/react/Paper'

const sheet = StyleSheet.create((theme) => ({ card: { padding: theme.space[2] } }))

class Panel extends Component<{ styles: { card: StyleOverride } }> {
  render() {
    return <Paper style={this.props.styles.card}>...</Paper>
  }
}

export default withStyle(sheet)(Panel)
```
