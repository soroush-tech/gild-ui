# ContextMenu

A [`MenuList`](../MenuList/README.md) opened by a right-click over its target, at the pointer - or,
from the keyboard, by the context-menu key or Shift+F10 at the focused element. It is placed and
closes as [`Menu`](../Menu/README.md) does, and gives focus back to where it was. The browser's own
context menu is held back only when this one opens.

Client component: its entry carries `'use client'`, so a server component can import and render it.

```tsx
import { ContextMenu } from '@gild-ui/react/Menu'
import { MenuItem } from '@gild-ui/react/MenuItem'

;<ContextMenu target={<Canvas />} aria-label="Canvas" onSelect={run}>
  <MenuItem value="paste" shortcut="Control+V">
    Paste
  </MenuItem>
  <MenuItem value="select-all">Select all</MenuItem>
</ContextMenu>
```

Rows can come as data instead, with `items` - the same entries
[`MenuItems`](../MenuItems/README.md) renders:

```tsx
<ContextMenu
  target={<Canvas />}
  items={[
    { value: 'paste', label: 'Paste', shortcut: 'Control+V' },
    { type: 'divider' },
    { label: 'Align', submenu: [{ value: 'left', label: 'Left' }] },
  ]}
/>
```

## Props

| Prop              | Type                                          | Default                                     | Description                                                                                                                                                                                                             |
| ----------------- | --------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `target`          | `ReactElement`                                | -                                           | The element whose right-click opens the menu. Its own `onContextMenu` / `onKeyDown` still run. Optional when the app opens the menu with `isOpen` and `anchorPosition`.                                                 |
| `isOpen`          | `boolean`                                     | -                                           | Whether it is open, when the app decides: it opens at `anchorPosition`, asks to close through `onClose`, and a right-click on `target` is the app's.                                                                    |
| `anchorPosition`  | `{ top, left }`                               | -                                           | With `isOpen`: a point in the window (client coordinates, as Popover's) to open at. A changed point moves the open list. Without one it stays closed.                                                                   |
| `children`        | `ReactNode`                                   | -                                           | `MenuItem` rows and `MenuDivider`s.                                                                                                                                                                                     |
| `items`           | `MenuItemData[]`                              | -                                           | The rows as data, in place of `children`.                                                                                                                                                                               |
| `onClose`         | `(event, reason: MenuCloseReason) => void`    | -                                           | Fired when the menu closes: `'escapeKey'`, `'select'` or `'blur'`.                                                                                                                                                      |
| `onSelect`        | `(value: string \| number) => void`           | -                                           | Fired with a row's `value` when a row that has one is chosen.                                                                                                                                                           |
| `onKeyDown`       | `(event: KeyboardEvent<HTMLElement>) => void` | -                                           | Fired with the key events of the menu's lists (the list and every submenu's) after the menu has handled them - the arrow keys, Home, End, type-ahead, Escape. `preventDefault()` there does not undo what the menu did. |
| `marginThreshold` | `keyof Theme['space']`                        | `2`                                         | The least room between the list and the window's edge.                                                                                                                                                                  |
| `elevation`       | `PaperElevation` (0-24)                       | `8`                                         | Shadow depth of the surface.                                                                                                                                                                                            |
| `borderRadius`    | `keyof Theme['radii']`                        | `theme.defaults.surfaceRadius`, else square | Corner radius of the list.                                                                                                                                                                                              |
| `layer`           | `keyof Theme['zOrder']`                       | `'modal'`                                   | Stacking layer.                                                                                                                                                                                                         |
| `emptyLabel`      | `ReactNode`                                   | -                                           | Shown as one disabled row when the menu has no rows; without it, the list stays empty.                                                                                                                                  |
| `color`           | `keyof Theme['palette']`                      | -                                           | Accent color for every row.                                                                                                                                                                                             |
| `textColor`       | `keyof Theme['text']`                         | -                                           | Base text color for every row.                                                                                                                                                                                          |
| `size`            | `keyof Theme['sizes']`                        | -                                           | Density token for every row.                                                                                                                                                                                            |
| `dense`           | `boolean`                                     | -                                           | Compact vertical padding for every row.                                                                                                                                                                                 |
| `aria-label`      | `string`                                      | -                                           | Names the list.                                                                                                                                                                                                         |
| `id`              | `string`                                      | a generated one                             | The id of the list.                                                                                                                                                                                                     |
| `className`       | `string`                                      | -                                           | Class on the menu's root.                                                                                                                                                                                               |
| `style`           | `StyleOverride`                               | -                                           | Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`.                                                                                                 |
| `slotProps`       | `{ root?, paper?, list? }`                    | -                                           | Overrides per slot - `style`, `className`, `data-*` and `aria-*` - for the slots a theme can style.                                                                                                                     |

## Notes

- **Placement.** Its top-left corner at the pointer (top-right, right to left), moved above or to
  the other side where the window has no room, and kept `marginThreshold` inside it. From the
  keyboard it opens at the focused element's bottom start corner.
- **Layout.** The root is `display: contents`, so wrapping a target changes nothing about how it
  lays out. Its surface has a `paper` slot of its own, over `Menu`'s:
  `theme.components.Menu.styleOverrides.paper` styles every menu's surface,
  `theme.components.ContextMenu.styleOverrides.paper` only this one's.
- **The list.** `slotProps.list` is the `role="menu"` list and every submenu's list: `style`,
  `className`, `data-*` and `aria-*`; the menu's own `role` and `id` win, and so does its
  `aria-label`. `theme.components.Menu.styleOverrides.list` styles every menu's lists,
  `theme.components.ContextMenu.styleOverrides.list` this one's alone.
- **Where its props go.** The look goes to the root and the attributes to the main element: `style`
  and `className` to the root, the box around the target; `id`, `data-*` (`data-testid` too) and
  `aria-*` to the `role="menu"` list, which is there while the menu is open. `slotProps.root` reaches
  the root's attributes.
- Submenus, the keys inside the list and focus following the pointer are the same as in a `Menu`.
