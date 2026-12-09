# ButtonGroup

Related buttons joined into one cluster, written once for the web and a phone. Client component.

```tsx
import { Button } from '@gild-ui/react-hybrid/Button'
import { ButtonGroup } from '@gild-ui/react-hybrid/ButtonGroup'

;<ButtonGroup variant="contained" aria-label="Text alignment">
  <Button>Left</Button>
  <Button>Center</Button>
  <Button>Right</Button>
</ButtonGroup>
```

The props, slot (`root`), owner state and `ButtonGroupContext` of the
[web's ButtonGroup](../../../react/src/ButtonGroup/README.md): a row (or a column,
`orientation="vertical"`) with `role="group"`, as wide as its buttons (or its container, `fullWidth`). It
gives its buttons `variant` (`'outlined'` by default), `color`, `size`, `disabled` and `fullWidth`; a
button's own prop wins. A button of this package reads only a group of this package.

## The joints, on both platforms

Neither platform styles the children from the group: the group tells each child its place, and a
`Button` (a `ToggleButton`, a `Fab`) draws it.

- The group's `borderRadius` on the outer corners only (the start and end corners of a row, which follow
  the direction; the top and the bottom of a column), every inner corner square, and a lone button
  rounded all round.
- Between two buttons the doubled border collapses (a negative margin on the start, or the top, of the
  second) and one seam shows there: none for `outlined` buttons, whose own border is the seam, the
  colour's `dark` shade for `contained` ones, a translucent `main` for `text` ones.
- With `fullWidth` each button takes an equal share (`flex: 1`).
- The places follow the children: the children of a fragment are children of the group, and `null` or
  `false` is none. A component that renders two buttons is one place, and a child that is not a button
  draws no joint. **Changed on the web:** `@gild-ui/react`'s group joins whatever elements it holds with
  child selectors, and a button's own `borderRadius` does not win over the group's corners there.

## On a phone

- A view, as wide as its buttons (`alignSelf: 'flex-start'`) or its container with `fullWidth`
  (`alignSelf: 'stretch'`).
- `as` is the web's: a phone has one kind of view. `className` and `data-*` are accepted and ignored;
  `data-testid` is `testID`.
