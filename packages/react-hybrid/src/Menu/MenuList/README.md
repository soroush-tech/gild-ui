# MenuList

A `role="menu"` list of rows, written once for the web and a phone: it gives its rows their look (`color`,
`textColor`, `size`, `dense`), which a list inside it takes unless it sets its own, and tells `onSelect` -
and its menu, or the list it sits in - which row was chosen. It renders in place: `Menu` floats one next
to a trigger. Client component.

```tsx
import { MenuList } from '@gild-ui/react-hybrid/Menu'
import { MenuItem } from '@gild-ui/react-hybrid/MenuItem'

;<MenuList aria-label="File" onSelect={run}>
  <MenuItem value="open">Open...</MenuItem>
  <MenuItem value="delete">Delete</MenuItem>
</MenuList>
```

The props, slot (`root`) and owner state of the
[web's MenuList](../../../../react/src/Menu/MenuList/README.md).

## On the web

- As in `@gild-ui/react`: the arrows, Home and End move the focus between its own rows, skipping a disabled
  one, round the ends unless `shouldWrap` is off; typing jumps to a row by its label; `shouldAutoFocus`
  focuses the checked row, or the first enabled one, as it mounts. `onKeyDown` hears a key first, and
  keeps it from the list by preventing it.

## On a phone

- A finger presses the row it wants: `shouldWrap`, `shouldAutoFocus` and `onKeyDown` are accepted and not
  used.
- The space props are read under the list's own padding: a shorthand (`p`) does not replace its padding
  above and below (`pt`, `pb` do).
- `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
