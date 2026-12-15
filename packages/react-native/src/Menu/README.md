# Menu

A trigger and the `MenuList` it opens, as in `@gild-ui/react`, with `MenuList`, `MenuDivider`, `MenuItems` and `ContextMenu`. The list is drawn over the screens through the app's [`PortalHost`](../Portal/README.md), under its trigger (`align`), flipped above it for want of room and kept `marginThreshold` from the edges. **Client component.**

```tsx
import { Menu, MenuDivider, ContextMenu } from '@gild-ui/react-native/Menu'
import { MenuItem } from '@gild-ui/react-native/MenuItem'
import { Button } from '@gild-ui/react-native/Button'

function EditMenu() {
  return (
    <Menu trigger={<Button>Edit</Button>} onSelect={run}>
      <MenuItem value="cut">Cut</MenuItem>
      <MenuItem value="copy">Copy</MenuItem>
      <MenuDivider />
      <MenuItem submenu={<MenuItem value="link">Copy link</MenuItem>}>Share</MenuItem>
    </Menu>
  )
}

function Canvas() {
  return (
    <ContextMenu target={<Card />} items={[{ value: 'delete', label: 'Delete' }]} onSelect={run} />
  )
}
```

Same props, slots (`root`, `paper`, `list`; `ContextMenu`'s own), owner states and theme configs as the [web's](../../../react/src/Menu/Menu/README.md).

## React Native

- **Decision: opened anchored, as Popover is.** The menu's box round its trigger is measured where it sits in the window (`measureInWindow`), and so is the layer the list is drawn on; the list is placed in the layer's coordinates by the web's own arithmetic, hidden until it has been laid out, and placed again when the layer is laid out again (the window turns).
- **Decision: a press away closes it.** A press of a row chooses it (`onClose(event, 'select')`), a press of the trigger again closes it (`'triggerClick'`), and so does a press anywhere away from the list, on a transparent layer under it (`'blur'`). The back button of Android is not handled yet.
- **Decision: touch, not keys.** A phone has no keyboard to walk a list with: the arrow keys, Home, End, type-ahead and Escape have no form, and no focus is moved or given back. `onStep` and `onKeyDown` (`Menu`, `ContextMenu`) and `shouldWrap`, `shouldAutoFocus` and `onKeyDown` (`MenuList`) are accepted and not used.
- **Decision: `ContextMenu` opens on a long press.** A phone has no right-click: a long press of the target opens the list where the finger was (`pageX`, `pageY`), after the target's own `onLongPress`. Controlled with `isOpen` and `anchorPosition`, a long press is the app's.
- A submenu opens in place, under its row, set in - see [`MenuItem`](../MenuItem/README.md).
- The list is not scrolled: a menu taller than the screen is cut, so keep its rows few, or put them in a `ScrollView` of the app's.
- Right to left, `align` is not mirrored yet.
- `className` and `data-*` are accepted and ignored, `data-testid` is `testID`; `aria-*` and `id` go to the list.
