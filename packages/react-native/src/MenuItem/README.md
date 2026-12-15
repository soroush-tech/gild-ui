# MenuItem

A row of a list, as in `@gild-ui/react`: inside a [`MenuList`](../Menu/README.md) a menu row a finger presses, with a leading icon column, its label and its shortcut; anywhere else a `Select`'s option (`role="option"`, `aria-selected`). **Client component.**

```tsx
import { MenuList } from '@gild-ui/react-native/Menu'
import { MenuItem } from '@gild-ui/react-native/MenuItem'
import { Icon } from '@gild-ui/react-native/Icon'

function FileList() {
  return (
    <MenuList onSelect={run}>
      <MenuItem value="open" startIcon={<Icon name="folder" size="sm" />}>
        Open...
      </MenuItem>
      <MenuItem value="share" disabled note="Coming later">
        Share...
      </MenuItem>
      <MenuItem value="wrap" role="menuitemcheckbox" selected={isWrapped}>
        Wrap lines
      </MenuItem>
    </MenuList>
  )
}
```

Same props, slots (`root`, `check`, `startIcon`, `label`, `shortcut`, `submenuIcon`, `entry`, `secondaryAction`) and owner state as the [web's](../../../react/src/MenuItem/README.md).

## React Native

- **Decision: rows are Pressables.** A row is the platform `Pressable`, `role="menuitem"`, chosen by a press (`onClick`, then the list's `onSelect`), and highlighted while a finger holds it - a phone has no hover or focus to show. A disabled row is greyed, `aria-disabled`, and not chosen; it still takes a long press, for its note.
- **Decision: the checkable roles are a phone's.** A phone's screen reader has no `menuitemradio` or `menuitemcheckbox`: such a row is a `radio` or a `checkbox`, with `aria-checked`, ticked in its icon column when `selected`.
- **Decision: a submenu opens in place.** A phone has no room beside a menu: a press of a row with a `submenu` opens it under the row, set in, and another press closes it (`aria-expanded`). A choice in it is the menu's. An empty submenu (`null` or `[]`) shows `emptyLabel`.
- `note` is the row's [`Tooltip`](../Tooltip/README.md), shown on a long press, and its `accessibilityHint`.
- `secondaryAction` sits beside the row in its entry (`role="none"`), hidden from the screen reader unless `shouldAnnounceSecondaryAction`.
- A label and a shortcut that are text are drawn in a `Text` of the row's color; anything else as it is.
- What a keyboard and a document do is accepted and not used: `as`, `autoFocus`, `focusVisibleClassName` and `aria-keyshortcuts`.
- `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
