# Menu

A trigger and the `MenuList` it opens, written once for the web and a phone: the entry
`@gild-ui/react-hybrid/Menu` has `Menu`, `MenuList`, `MenuDivider`, `MenuItems` and `ContextMenu`, and the
context of a list (`MenuListContext`, `useMenuListContext`). The rows are each a
[`MenuItem`](../MenuItem/README.md). Not modal: no focus trap and no scroll lock. Client component.

```tsx
import { ContextMenu, Menu, MenuDivider } from '@gild-ui/react-hybrid/Menu'
import { MenuItem } from '@gild-ui/react-hybrid/MenuItem'
import { Button } from '@gild-ui/react-hybrid/Button'
import { Pressable } from '@gild-ui/react-hybrid/Pressable'

;<Menu trigger={<Button>Edit</Button>} onSelect={run}>
  <MenuItem value="cut">Cut</MenuItem>
  <MenuItem value="copy">Copy</MenuItem>
  <MenuDivider />
  <MenuItem submenu={<MenuItem value="link">Copy link</MenuItem>}>Share</MenuItem>
</Menu>

;<ContextMenu
  target={<Pressable p={4}>Canvas</Pressable>}
  items={[{ value: 'delete', label: 'Delete' }]}
  onSelect={run}
/>
```

The props, slots and owner states of the web's [Menu](../../../react/src/Menu/) family. Each member's README
has its props and what a phone does with them:

- [Menu](./Menu/README.md): a trigger and the list it opens.
- [MenuList](./MenuList/README.md): a `role="menu"` list of rows, in place.
- [MenuDivider](./MenuDivider/README.md): a line between groups of rows.
- [MenuItems](./MenuItems/README.md): the rows of a list, from data.
- [ContextMenu](./ContextMenu/README.md): a list opened by a right click on the web, a long press on a
  phone.
