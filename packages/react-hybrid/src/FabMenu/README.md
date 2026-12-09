# FabMenu

A `Fab` that opens a stack of actions - extended pills, each a `FabMenuItem` - from one corner of a page or
a screen, written once for the web and a phone: the entry `@gild-ui/react-hybrid/FabMenu` has both. The
trigger says whether it is open (`aria-expanded`), its icon turning to a close one while it is; the actions
zoom in over `theme.transitions`, the one next to the trigger first. Client component.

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

The props, slots and owner states of the web's [FabMenu](../../../react/src/FabMenu/) family. Each member's
README has its props and what a phone does with them:

- [FabMenu](./FabMenu/README.md): the trigger and the stack of actions it opens.
- [FabMenuItem](./FabMenuItem/README.md): one action of the stack.
