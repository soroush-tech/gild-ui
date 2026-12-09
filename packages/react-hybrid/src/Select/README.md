# Select

The select to use for every choice from a list, written once for the web and a phone. Client component.

```tsx
import { Select } from '@gild-ui/react-hybrid/Select'
import { MenuItem } from '@gild-ui/react-hybrid/MenuItem'

;<Select variant="outlined" placeholder="Pick a platform" onChange={(value) => setPlatform(value)}>
  <MenuItem value="web">Web</MenuItem>
  <MenuItem value="android">Android</MenuItem>
  <MenuItem value="ios">iOS</MenuItem>
</Select>
```

The props, slots (`root`, `value`, `valueArea`, `valueGhost`, `listbox`) and owner state of the
[web's Select](../../../react/src/Select/README.md). Its options are its [`MenuItem`](../MenuItem/README.md)
children, each with a `value`; a child with none (a heading row) is drawn as it is. It chooses one value, or
several with `multiple`, and takes the field state of the [`FormControl`](../FormControl/README.md) and `Form`
around it. `style`, `className` and the space and width props go to the field.

## On both platforms

- The field is a `role="combobox"` with `aria-haspopup="listbox"`, `aria-expanded` and, while open,
  `aria-controls`; it is named by `aria-label`, or by its `FormLabel` (`aria-labelledby`, unless `labelId` is
  given). It shows the chosen label in one line, a list of labels joined with `, ` in option order, else the
  `placeholder`; `renderValue` draws in its place. Without `autoWidth`, every label is laid out unseen and of
  no height above the value (`valueGhost`, hidden from the screen reader), so the field is as wide as its
  widest label and keeps its width as the choice changes.
- A press opens the list and another closes it. The list is drawn under the field, along its start edge (its
  right edge right to left), flipped above it for want of room, at least as wide as it, on the field's `bg`
  and `borderRadius` with the eighth shadow, on the `modal` layer. Its options are the `MenuItem`s, with
  `role="option"` and `aria-selected`, in a list that scrolls past 16rem (256 points on a phone), named as the
  field is. A press on an option chooses it: one closes the list; with `multiple` the list stays open and a
  press toggles the option, ticked in its check column. `color`, `textColor` and `size` reach every option, an
  option's own `color` and `textColor` winning.
- The field takes its accent while the list is open. A disabled field is faded, `aria-disabled`, and opens
  nothing.
- `native` renders [`NativeSelect`](../NativeSelect/README.md), single-select, the options' labels as text:
  the browser's `<select>` on the web, and on a phone this list (see there).

## On the web

- As in `@gild-ui/react`: ArrowDown and ArrowUp open the list and move its highlight
  (`aria-activedescendant`), passing over disabled options; Home and End go to its ends; Enter and Space open
  the list, or choose the highlighted option; Escape closes it. The focus leaving the field closes the list,
  and a press of the list keeps the focus on the field. `name` sends the value with a form, a list joined with
  commas.
- **Change from `@gild-ui/react`:** the list is no longer drawn in a portal: it is drawn after the field,
  fixed in the window and placed against the field (moved back by what a transformed ancestor shifts it), as
  `Menu`'s list is. It is no `Popover`: there is no layer of its own to close it, the field's focus does.
- The `listbox` slot is the `ul` of the options, which scrolls them past 16rem as `@gild-ui/react`'s does: a
  `maxHeight` given to `listbox` (by `slotProps` or the theme) is the height past which it scrolls.
- **Change from `@gild-ui/react`:** the list is also named by `aria-label` when one is given.
- **Change from `@gild-ui/react`:** the value area is a column (the ghost labels of no height, then the value)
  instead of a grid that stacks them in one cell; the field is as wide either way.

## On a phone

- The field is the platform's pressable, `role="combobox"`; it takes its accent while a finger holds it. A
  phone has no `<label for>` and no `aria-describedby`: in a `FormControl` its screen reader names the field
  by its `FormLabel`'s text and reads its `FormHelperText`'s text as a hint. The value and the icon are in the
  field's color (its `textColor`, else the accent color's `main`), in the size of its `size`.
- The list is drawn over the screens into the app's [`PortalHost`](../Portal/README.md), over a see-through
  backdrop: a press beside the list, the back button or the screen reader's escape closes it. Without a
  `PortalHost` it is drawn in place. The field and the layer are measured in the window, and the list is
  see-through until it is placed. The list (the `listbox` slot) is the platform's scroll view, which scrolls
  past 256 points, or past its slot's `maxHeight`. A phone has no `listbox` role: the list has `role="list"`.
- A phone reports no keys: the arrows, Home, End, Enter, Space and Escape have no form, and no option is
  highlighted. `name` has no form to go to.
- **Change from `@gild-ui/react-native`:** the field is as wide as its widest label (at least the theme's
  `inputMinWidth`), as on the web; it was the least width, the labels cut to it.
- **Change from `@gild-ui/react-native`:** `native` renders `NativeSelect`, which on a phone is this list,
  single-select, with the options' labels as text; `native` was ignored.
- **Change from `@gild-ui/react-native`:** right to left, the list ends at the field's right edge.
- Accepted and not used: `className`, and the `data-*` attributes but `data-testid` (`testID`).
