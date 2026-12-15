# Menu

A trigger and the `MenuList` it opens, written once for the web and a phone, with `MenuList`,
`MenuDivider`, `MenuItems`, `ContextMenu` and the context of a list (`MenuListContext`,
`useMenuListContext`). Not modal: no focus trap and no scroll lock. Client component.

```tsx
import { Menu, MenuDivider } from '@gild-ui/react-hybrid/Menu'
import { MenuItem } from '@gild-ui/react-hybrid/MenuItem'
import { Button } from '@gild-ui/react-hybrid/Button'

;<Menu trigger={<Button>Edit</Button>} onSelect={run}>
  <MenuItem value="cut">Cut</MenuItem>
  <MenuItem value="copy">Copy</MenuItem>
  <MenuDivider />
  <MenuItem submenu={<MenuItem value="link">Copy link</MenuItem>}>Share</MenuItem>
</Menu>
```

The props, slots (`root`, `paper`, `list`) and owner state of the
[web's Menu](../../../../react/src/Menu/Menu/README.md).

## On both platforms

- A press of the trigger opens the list (`onOpen`) and a press of it again closes it (`'triggerClick'`); a
  chosen row closes it (`'select'`), a row of a submenu too.
- The list is placed under the trigger, lined up with `align`, flipped above it for want of room below and
  kept `marginThreshold` from the edges; right to left the placement is the mirror. It is as high as the
  window (a phone: its layer) allows, less that margin at both ends, and scrolls its rows past it.

## On the web

- As in `@gild-ui/react`: the list is `position: fixed` in the window but stays inside the menu's box in
  the page; Escape closes it (`'escapeKey'`) and the focus leaving it (`'blur'`), the focus going back to
  the trigger but for `'blur'`. Down or Up on the trigger opens it; the arrows, Home, End and type-ahead
  move between the rows; Left and Right call `onStep`; `onKeyDown` hears the keys after the menu.

## On a phone

- **Decision: drawn over the screens.** The list is drawn in the app's `PortalHost`, on its `layer`, over a
  see-through backdrop: a press beside the list closes it (`'blur'`), and so do the back button and the
  screen reader's escape (`'escapeKey'`), the list opened last first. The trigger's box is measured in the
  window (`measureInWindow`), the list by its layout; it is see-through until placed.
- **Change from `@gild-ui/react-native`:** the back button closes it (it did nothing), right to left the
  placement is mirrored (it was always left to right), and a long list scrolls inside the layer (it grew
  past the screen).
- A phone has no keys to walk the list with and no keyboard focus: `onStep` and `onKeyDown` are accepted
  and not used, and no focus is moved or given back.
- `aria-controls` and `aria-haspopup` reach the trigger, which a phone's screen reader does not read;
  `aria-labelledby` names the list on Android only.
- `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
