# FabMenu

A `Fab` that opens a stack of actions - extended pills, each a `FabMenuItem` - from one corner of a page.
The trigger is a disclosure button (`aria-expanded`, `aria-controls`) whose icon turns to a close one while
the menu is open. The actions zoom in over `theme.transitions`, the one next to the trigger first, and are
out of the tree while it is closed. Where it floats is the page's: no position is built in.

Client component: its entry carries `'use client'`, so a server component can import and render it.

```tsx
import { FabMenu, FabMenuItem } from '@gild-ui/react/FabMenu'

;<FabMenu aria-label="Create">
  <FabMenuItem icon={<Icon name="add" color="inherit" />} onClick={newDocument}>
    New document
  </FabMenuItem>
  <FabMenuItem onClick={newFolder}>New folder</FabMenuItem>
</FabMenu>
```

## Props

| Prop                        | Type                     | Default                    | Description                                                                                 |
| --------------------------- | ------------------------ | -------------------------- | ------------------------------------------------------------------------------------------- |
| `children`                  | `FabMenuItem`s           | -                          | The actions, in the order they are drawn: top to bottom.                                    |
| `icon` / `closeIcon`        | `ReactNode`              | an add icon / a close icon | The trigger's icon while closed and while open.                                             |
| `label`                     | `ReactNode`              | -                          | A label makes the trigger an extended fab; without it, it is a circle.                      |
| `aria-label`                | `string`                 | -                          | Names a trigger with no label - the same open or closed.                                    |
| `isOpen` / `defaultOpen`    | `boolean`                | `false`                    | Controlled with `onOpen` and `onClose`, or at first.                                        |
| `onOpen` / `onClose`        | `(event) => void`        | -                          | Fired when it asks to open or close - on a press, Escape, a press away or an action chosen. |
| `direction`                 | `'up'                    | 'down'                     | 'left'                                                                                      | 'right'`                                                                                                                       | `'up'` | A column above or below the trigger, or a row beside it. `left` and `right` are the page's start and end side, so they swap right to left. |
| `align`                     | `'start'                 | 'end'`                     | the side with more room                                                                     | The edge of the trigger a column lines up with; mirrored right to left. A row is level with the trigger, so it does not apply. |
| `color`                     | `keyof Theme['palette']` | `'primary'`                | The trigger's color.                                                                        |
| `size`                      | `keyof Theme['sizes']`   | `'md'`                     | The trigger's size, and the items'.                                                         |
| `m`, `p`, ... , `className` |                          |                            | Spacing as `theme.space` keys; on the root.                                                 |
| `data-*`, `aria-*`          |                          |                            | On the trigger, which keeps its own `aria-expanded` and `aria-controls`.                    |

## Against the window

The actions are measured against the window as the menu opens, and again as the window is resized or the page
scrolls - so a menu near the edge of a small screen never opens off it. The room kept from the edge is
`theme.space[2]`; the step between the actions `theme.space[1]`.

- **A row that does not fit becomes a column.** If a row is wider than the room beside the trigger, it opens as a
  column instead - above the trigger where there is more room above it, else below - and goes back to the
  row once the window has room for it. Each action counts as wide as its whole label.
- **A column with no `align` goes toward the room.** With no `align`, as a prop or in `defaultProps`, it lines up
  with the edge of the trigger that has more room beyond it - the end edge when the two are equal - so a trigger
  in the end corner of a page opens along its end edge, and one in the start half of the window opens inward.
- **A column is no wider than the room it has,** along the edge it lines up with, so a long label is cut with an
  ellipsis and the action stays on the screen.
- **A column is no taller than the room it has,** and scrolls when it would be: the focus keys still reach every
  action, scrolling it into view.

## Keyboard

- Enter and Space press the trigger. On a closed trigger the arrows of the axis the actions go along open it:
  ArrowUp and ArrowDown for a column, ArrowLeft and ArrowRight for a row.
- Open, those arrows move the focus along what is drawn - the actions and the trigger, top to bottom or
  from side to side - without wrapping, skipping an action that is off; Home and End go to the first and the
  last. A row reads the other way right to left, and so do its arrows. The other axis's arrows are the page's.
- Escape closes it and returns the focus to the trigger; so does choosing an action. A press anywhere else
  closes it too, and leaves the focus where the press put it.

## Customization

`theme.components.FabMenu` styles the `root` (the trigger's box) and the `list` (the stack of actions). Its
`defaultProps` set `direction`, `align`, `color` and `size`. The trigger and the items are `Fab`s: their
look is `theme.components.Fab`'s.

## Accessibility

- The trigger has `aria-expanded` and, while open, `aria-controls` the stack. A circular trigger needs an
  `aria-label`; an extended one is named by its label.
- Closed, the actions are `visibility: hidden`: out of the tab order and the accessibility tree.
- The stack is a disclosure of buttons, not a `menu`: use `Menu` for a list of commands that takes arrow
  keys as its only way in.

## Overrides

`style` takes an entry of `StyleSheet.create`, or a list of them with `false`, `null` and `undefined`, and overrides the CSS of the root. `slotProps` takes, for each slot (`root`, `list`), a `style` of the same kind, a `className`, and `data-*` and `aria-*` attributes. `slotProps.root` and `style` are one channel: `style` is merged after `slotProps.root.style`, so it wins.

The look goes to the root and the attributes to the main element: `style`, `className` and the space props to the root, the box around the trigger and its actions; `data-*` (`data-testid` too) and `aria-*` to the trigger, the button the user works. `slotProps.root` reaches the root's attributes.
