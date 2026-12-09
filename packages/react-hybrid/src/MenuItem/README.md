# MenuItem

A row of a list, written once for the web and a phone. Inside a [`MenuList`](../Menu/MenuList/README.md) it
is a menu row - a leading icon column, its label and its shortcut - chosen by a press; a row with a
`submenu` opens it beside itself. Anywhere else it is a `Select`'s option (`role="option"`,
`aria-selected`, a tick column with `multiple`). Client component.

```tsx
import { MenuList } from '@gild-ui/react-hybrid/Menu'
import { MenuItem } from '@gild-ui/react-hybrid/MenuItem'
import { Icon } from '@gild-ui/react-hybrid/Icon'

;<MenuList onSelect={run}>
  <MenuItem
    value="open"
    startIcon={<Icon name="folder" size="sm" color="inherit" />}
    shortcut="Ctrl+O"
  >
    Open...
  </MenuItem>
  <MenuItem value="share" disabled note="Coming later">
    Share...
  </MenuItem>
  <MenuItem value="wrap" role="menuitemcheckbox" selected={isWrapped}>
    Wrap lines
  </MenuItem>
</MenuList>
```

The props, slots (`root`, `check`, `startIcon`, `label`, `shortcut`, `submenuIcon`, `entry`,
`secondaryAction`) and owner state of the [web's MenuItem](../../../react/src/MenuItem/README.md).

## On both platforms

- A press chooses a row: its `onClick`, then its list's `onSelect` and its menu's close. A disabled row is
  greyed and `aria-disabled`, and not chosen; it still shows its `note`.
- **Decision: a submenu opens beside its row, or under it (or over it) where there is no room on either
  side** - the same rule on both platforms, so on a phone, which rarely has room beside a menu, it mostly
  opens under the row. A press of the row opens it; a choice in it is the menu's; an empty one (`null` or
  `[]`) shows `emptyLabel`.
- An option is shaded while selected or highlighted, and while the pointer rests on it.

## On the web

- As in `@gild-ui/react`: an `li` (a `div` in its entry) that takes the focus, which the pointer moves as it
  goes, filled while it has it, ringed for the keys; Enter (on the way down) and Space (on the way up)
  choose it; a submenu opens while its row has the focus, the inward key, Enter or Space go into it and
  the outward key or Escape come back. An option leaves the focus on its field.

## On a phone

- **Decision: rows are the platform's pressable**, filled while a finger holds them (or a pointer device
  rests on them). The label, the shortcut and the icons take the row's colour and type.
- **Decision: the checkable roles are a phone's.** A phone's screen reader has no `menuitemradio` or
  `menuitemcheckbox`: such a row is a `radio` or a `checkbox`, with `aria-checked`.
- **Change from `@gild-ui/react-native`:** a submenu opened in place, under its row and set in, toggled by
  a press; now it is drawn over the screens beside (or under) its row, as on the web, and a press beside
  it or the back button closes it.
- `note` is the row's `Tooltip`, shown on a long press, and its hint to the screen reader.
- What a keyboard and a document do is accepted and not used: `as` (a row is always a pressable),
  `autoFocus`, `focusVisibleClassName` and `aria-keyshortcuts`.
- `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
