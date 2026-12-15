# FabMenuItem

One action of a [`FabMenu`](../FabMenu/README.md), written once for the web and a phone: an extended `Fab`
of the menu's size - a pill with its `icon` and a label - `secondary` unless it is given a `color`.
Pressing it runs `onClick` and closes the menu, and on the web the focus goes back to the trigger. It must
be inside a `FabMenu`. Client component.

```tsx
import { FabMenu, FabMenuItem } from '@gild-ui/react-hybrid/FabMenu'
import { Icon } from '@gild-ui/react-hybrid/Icon'

;<FabMenu aria-label="Create">
  <FabMenuItem icon={<Icon name="add" color="inherit" />} onClick={newDocument}>
    New document
  </FabMenuItem>
</FabMenu>
```

The props of the [web's FabMenuItem](../../../../react/src/FabMenu/FabMenuItem/README.md): any `Fab` prop
but its shape (`variant`, `size`, `isCollapsed`, `startIcon`), with `icon`; its `ref` gets its element.

## On a phone

- The menu is closed after `onClick`; the screen reader keeps its place, as a phone gives no focus back.
- What a phone reads differently of a fab is [Fab's](../../Fab/README.md#on-a-phone).

## On the web

- An action marks itself for the menu's keys through its `ref`, where `@gild-ui/react` gives it a
  `data-fab-menu-item` attribute: a disabled one is passed over, as there.
