# FabMenu

A `Fab` that opens a stack of actions - extended pills, each a `FabMenuItem` - from one corner of a screen, as in `@gild-ui/react`. The trigger says whether it is open (`aria-expanded`), its icon turning to a close one while it is. The actions zoom in over `theme.transitions`, the one next to the trigger first. **Client component.**

```tsx
import { StyleSheet } from '@gild-ui/react-native'
import { FabMenu, FabMenuItem } from '@gild-ui/react-native/FabMenu'

const styles = StyleSheet.create({ corner: { position: 'absolute', end: 16, bottom: 16 } })

;<FabMenu aria-label="Create" style={styles.corner}>
  <FabMenuItem icon={<Icon name="add" color="inherit" />} onClick={newDocument}>
    New document
  </FabMenuItem>
  <FabMenuItem onClick={newFolder}>New folder</FabMenuItem>
</FabMenu>
```

This is its own implementation of the same props: the trigger is this package's `Fab`, the actions its `Fab`s in `Zoom`s.

## React Native

- The actions are laid out against the trigger, out of the flow: a column above or below it, or a row beside it (`direction`), along the trigger's `start` or `end` edge (`align`), which follow the direction of the page as on the web.
- Where they go is worked out from the room each side of the trigger has, as on the web: the trigger is measured in the window (`measureInWindow`) as the menu opens and when the window changes (`Dimensions`). A row wider than the room beside the trigger becomes a column, above or below where there is more room; a column with no `align` goes toward the side of the window with more room; a column is no wider than the room it has. The room depends on the direction the page reads in, so the layout of each direction is worked out and each style is written for its direction with `dir()` (`configure({ plugins: [rtl()] })` and `Direction`).
- A column taller than the room it has is not limited and does not scroll on a phone.
- A phone has no keys to walk the actions with, no focus to give back and no press away to listen for: the trigger closes the menu, and so does choosing an action. `aria-controls` names an element of a document: the trigger does not carry it.
- `onOpen` and `onClose` are told of the press. `isOpen`, `defaultOpen`, `color`, `size`, `icon`, `closeIcon` and `label` are the web's.
- `data-*` and `aria-*` go to the trigger (`data-testid` is its `testID`); `style`, the space props and `slotProps.root` to the root, `slotProps.list` to the list.

## FabMenuItem

One action of a `FabMenu`: an extended `Fab` of the menu's size, `secondary` unless it is given a `color`, with its `icon` before its label. A press runs `onClick` and closes the menu. It takes any `Fab` prop but its shape (`variant`, `size`, `isCollapsed`), and must be in a `FabMenu`.
