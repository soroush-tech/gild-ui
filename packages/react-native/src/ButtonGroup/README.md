# ButtonGroup

Related buttons joined into one cluster, as in `@gild-ui/react`: a row (or a column, `orientation="vertical"`) of the platform `View`, as wide as its buttons (or its container, `fullWidth`), with `role="group"`. It gives its buttons `variant` (`'outlined'` by default), `color`, `size`, `disabled` and `fullWidth`; a button's own prop wins. **Client component.**

```tsx
import { Button } from '@gild-ui/react-native/Button'
import { ButtonGroup } from '@gild-ui/react-native/ButtonGroup'

;<ButtonGroup variant="contained" aria-label="Text alignment">
  <Button>Left</Button>
  <Button>Center</Button>
  <Button>Right</Button>
</ButtonGroup>
```

This is its own implementation of the same props.

## React Native

- The joined corners are kept in both directions. A phone has no `:first-of-type` or `> *`: the group tells each of its children its place, and a `Button` draws it - the group's `borderRadius` on the outer corners only (the start and end corners of a row, `borderTopStartRadius` and the others, which follow the direction; the top and bottom of a column), every inner corner square, and a lone button rounded all round.
- Between two buttons the doubled border collapses (a negative `marginStart`, or `marginTop` in a column) and one seam shows on the start (or top) edge of the second: none for `outlined` buttons, whose own border is the seam, the color's `dark` shade for `contained` ones, a translucent `main` for `text` ones.
- With `fullWidth` each button takes an equal share of the row (`flex: 1`).
- The place is given to each child of the group, so a `Button` is a direct child; one inside another component still takes the group's props.
- `as` is accepted and not used (a phone has one kind of view). `className` and `data-*` are accepted and ignored; `data-testid` is `testID`.
