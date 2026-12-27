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

### A plain element: `apply`

`apply(...entries)` (the root and `@gild-ui/react/css`) puts entries on an element of your own, which has no `style` prop of the library: it returns `{ className }`, to spread on the element. The entries are merged in order into one class, the last winning; `false`, `null` and `undefined` are dropped, a class name given as text is passed through, and `className` is `undefined` when nothing is left. The rule of the class is written as for a component.

```tsx
import { StyleSheet, apply } from '@gild-ui/react'

const styles = StyleSheet.create({ hero: { objectFit: 'cover', width: '100%' } })

function Hero() {
  return <img src="/hero.jpg" alt="" {...apply(styles.hero)} />
}
```

An entry of an object sheet goes as it is; an entry of a function sheet is read with `useStyle` first (`apply(useStyle(themed).card)`), since a handle has no theme there. Reading `entry.className` gives the same class on the same side, but `apply` is the API: it merges, it drops what is off, and it keeps the class names you add. In a server component `apply` gives the class, but nothing renders its rule with it: put the element in a client component, or give the entry to the `style` of a component, which renders its rule. A class name passed as text from a server component to a client component carries no rule either (below).

### A key made at run time: `at`

`at(key, style)` (the root and `@gild-ui/react/css`) writes a key that is made from a value, such as a media query from `theme.breakpoints`, or a selector with a component, in an object style, and spreads into it. Under the engine's strict style types a key computed in an object literal is a type error, which `at` avoids; the key must be a selector with `&`, one that starts with `:`, or an at-rule.

```tsx
import { StyleSheet, at } from '@gild-ui/react'

const sheet = StyleSheet.create((theme) => ({
  card: {
    display: 'grid',
    ...at(`@media (width >= ${theme.breakpoints.md})`, { columnGap: 20 }),
  },
}))
```

The key is checked as written, so build it in the call: `theme.breakpoints.up('md')` is typed `string`, which `at` does not take.

### A style stays on its side of a server component

In a framework with server components, a style does not cross from a server component to a client component: an entry, a handle or a class name given to a client component as a prop arrives without its CSS, and the element is unstyled (in development a styled client component warns once for each key). Most interactive components of the library (`Button`, `Tabs`, ...) are client components, so `<Button style={sheet.danger}>` written in a server component is unstyled; write it in a client component that imports the sheet, and let the server component pass a plain value (a string) to choose the style.

### A value that changes on every render

A style entry is made once, so a number that follows a drag or a measure does not belong in a sheet. Give it as a style prop of the component where one exists (`width={...}`), or keep it in a live value: `useStyleValue(initial, unit)` gives the value and a setter. In a style the value is a reference to a CSS variable, so the class is the same for every value and the setter changes the variable without a render. `css()` turns a style that holds it into an entry:

```tsx
import { css, useStyleValue } from '@gild-ui/react'
import { useMemo } from 'react'

function Thumb() {
  const [left, setLeft] = useStyleValue(10, '%')
  const style = useMemo(() => css({ left }), [left])
  return <Paper style={style} onPointerMove={(event) => setLeft(event.clientX / 4)} />
}
```

`-${value}` and `${color}1F` are not valid for a token or a live value: use `negate(value)` and `alpha(color, opacity)` from the root.

## Slots

A component with more than one part a theme can style (`<Name>Slot` in its folder) takes `slotProps`, keyed by exactly those slot names. One whose only slot is `root` (`View`, `Typography`, `Paper`, ...) takes none: its own `style`, `className`, `data-*` and `aria-*` are the root's. Each slot takes a `style` (as above), a `className`, and `data-*` and `aria-*` attributes, and nothing else: what a component controls (its handlers, its `ref`, its `id`) is not open to a slot. A slot's `style` is merged after the slot's own styles and the theme's, so it wins.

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

### Where props go

A component's own props reach two places. Its look - `style`, `className` and the style props (`m`, `width`, ...) - goes to the root, the outermost box, where layout works. Its attributes and behaviour - `aria-*`, `data-*` (`data-testid` too), `id`, form attributes and handlers - go to its main element: the one with the role, that the user works, where assistive technology reads a name and a state and where a form or a test finds the control. In most components the two are one element. Where they are not, the component's README says which is which: the `<input>` of a `Checkbox`, `Switch`, `Radio`, `TextInput`, `NumberInput`, `RangeInput` or `Autocomplete`, the `<select>` of a `NativeSelect`, the `role="menu"` list of a `Menu` and a `ContextMenu`, the `role="tab"` of a `Tab`, the `<button>` of an `AccordionSummary`, the `role="status"` box of a `Snackbar`, the body of a `Chip`. `slotProps` reaches the other side: `slotProps.root` for an attribute on the wrapper, `slotProps.input` for a look on the input.

```tsx
// The class and the margin go to the frame; the test id and the description to the <input>.
<TextInput className="search" m={2} data-testid="search" aria-description="Searches the docs" />
```

## `styled(Component)`

To use one restyled component in many places, wrap it once. The style objects and the functions of the theme and the props are the ones of `styled`:

```tsx
import { styled } from '@gild-ui/react'
import { Button } from '@gild-ui/react/Button'

const DangerButton = styled(Button)(({ theme }) => ({
  backgroundColor: theme.palette.error.main,
}))
```

## `Direction`

`Direction` (`@gild-ui/react/Direction`, also on the root) renders its children in a `div` with the `dir` attribute, for an area of the other direction than the page: a canvas, a map, a code sample. Its class has `display: contents`, so it takes no space, and it has no context, so it works in server components. Alone it sets the attribute; with `rtl()` in `configure`, the classes that hold both directions follow it ([right to left](./engine.md#right-to-left)).

```tsx
import { Direction } from '@gild-ui/react/Direction'

;<Direction dir="ltr">
  <Code />
</Direction>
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

## The theme a style function is given

In a function of `styled`, `StyleSheet.create`, `keyframes` or `Global`, `theme` is the CSS variable that holds each token (`var(--gild-space-2)`), typed so: `theme.space[2] * 2` is a type error, where it used to compile and give `NaN`. Compute with `multiply`, `add`, `subtract`, `divide` and `negate`, or read the number from `useTheme()`. The parts of a theme that are not CSS values (`sizes`, `typography`, `layout`, `transitions`, `breakpoints`, `components`, `defaults`) keep their real types. A function you write on its own types its parameter `StyleTheme` (from `@gild-ui/react`), whichever of `styled`, `Global`, `StyleSheet.create` and `keyframes` it is passed to, with registered themes or without; or it leaves the parameter without a type.

## Class components

`useStyle` and `useTheme` are hooks, so a class component cannot call them. `withStyle` and `withTheme` are their twins for a class (`@gild-ui/react/withStyle`, `/withTheme`). `withTheme(Component)` gives the component the active theme as its `theme` prop, typed as the theme the app registered. `withStyle(sheet)(Component)` gives it the entries of a sheet as its `styles` prop, as `useStyle(sheet)` does: `styles.card` goes to `style`, and a component whose `styles` names an entry the sheet does not have is a type error. The sheet is made once, where you write it.

```tsx
import { Component } from 'react'
import { StyleSheet, withStyle, type StyleOverride } from '@gild-ui/react'
import { Paper } from '@gild-ui/react/Paper'
import { Typography } from '@gild-ui/react/Typography'

const sheet = StyleSheet.create((theme) => ({
  card: { padding: theme.space[2] },
  title: { color: theme.text.secondary },
}))

class Panel extends Component<{ styles: { card: StyleOverride; title: StyleOverride } }> {
  render() {
    const { styles } = this.props
    return (
      <Paper style={styles.card}>
        <Typography style={styles.title}>...</Typography>
      </Paper>
    )
  }
}

export default withStyle(sheet)(Panel)
```

An entry is opaque, as `useStyle`'s: pass it on, do not read or spread it. A function component calls `useStyle(sheet)` instead.
