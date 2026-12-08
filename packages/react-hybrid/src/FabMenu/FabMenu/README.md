# FabMenu

A `Fab` that opens a stack of actions - extended pills, each a [`FabMenuItem`](../FabMenuItem/README.md) -
from one corner of a page or a screen, written once for the web and a phone. The trigger is a disclosure
button (`aria-expanded`) whose icon turns to a close one while the menu is open; the actions zoom in over
`theme.transitions`, the one next to the trigger first. Where it floats is the page's: no position is built
in. Client component.

```tsx
import { StyleSheet } from '@gild-ui/react-hybrid'
import { FabMenu, FabMenuItem } from '@gild-ui/react-hybrid/FabMenu'
import { Icon } from '@gild-ui/react-hybrid/Icon'

const styles = StyleSheet.create({
  corner: { position: 'absolute', insetInlineEnd: 16, bottom: 16 },
})

;<FabMenu aria-label="Create" style={styles.corner}>
  <FabMenuItem icon={<Icon name="add" color="inherit" />} onClick={newDocument}>
    New document
  </FabMenuItem>
  <FabMenuItem onClick={newFolder}>New folder</FabMenuItem>
</FabMenu>
```

The props, slots (`root`, `list`) and owner state of the
[web's FabMenu](../../../../react/src/FabMenu/FabMenu/README.md): where the actions go against the window
(a row that does not fit becomes a column, a column with no `align` goes toward the room, a column is no
wider than the room it has), its keys and its customization are the web's.

## On a phone

- The trigger is measured in the window (`measureInWindow`) as the menu opens, on each render while it is
  open, and when the window changes (a turn of the device, a split screen), as in `@gild-ui/react-native`.
  A scroll of the screen does not measure it again: a menu floats over a screen.
- **As today, a column taller than the room it has is not limited and does not scroll.** The web's limit,
  its scroll and the room kept for the focus ring are the web's alone.
- The room each side of the trigger depends on the direction the screen reads in, so the layout of each
  direction is worked out and the list draws the one of its `Direction` (`dir()`): a screen laid out right to
  left is under a `Direction dir="rtl"`.
- A phone has no keys to walk the actions with and no press away to listen for, and its screen reader keeps
  its place: the trigger closes the menu, and so does choosing an action. `aria-controls` is passed and has
  no meaning on a phone.
- `onOpen` and `onClose` are told of the press. `data-*` and `aria-*` go to the trigger (`data-testid` is
  its `testID`); `style`, the space props and `slotProps.root` to the root, `slotProps.list` to the list.
- What a phone reads differently of the trigger and the actions is [Fab's](../../Fab/README.md#on-a-phone).

## On the web

- **Changed:** the stack is placed a space step clear of the trigger with `100%` and a margin
  (`bottom: 100%` and `margin-bottom: theme.space[1]`), where `@gild-ui/react` writes
  `calc(100% + theme.space[1])`: the same place.
- **Changed:** the layouts of both directions are worked out, and each is written under its `:dir()`, where
  `@gild-ui/react` reads the page's direction from the trigger's nearest `dir`.
- **Changed:** a row's own width is read while the actions are drawn as a row, in both directions, and kept
  while a column cuts their labels; another number of actions draws them as a row again, before paint, to be
  measured. `@gild-ui/react` adds up the width of each action and of the part of its label that is cut.
- **Changed:** it is measured again on a scroll of any element of the page, not of the window alone, and on a
  resize that changes the window's size.
