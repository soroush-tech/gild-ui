# Select

The select to use for every choice from a list, as in `@gild-ui/react`: a field showing the chosen label, which opens the list of its [`MenuItem`](../MenuItem/README.md) children over the screens, under the field. It chooses one value, or several with `multiple`, and takes the field state of the `FormControl` and `Form` around it. On a phone it is the one select: `@gild-ui/react-native` has no `NativeSelect` (see [its README](../NativeSelect/README.md)). **Client component.**

```tsx
import { Select } from '@gild-ui/react-native/Select'
import { MenuItem } from '@gild-ui/react-native/MenuItem'
import { PortalHost } from '@gild-ui/react-native/Portal'

// Once, at the root of the app, inside its ThemeProvider: the list is drawn there.
;<PortalHost>
  <Select variant="outlined" placeholder="Pick a platform" onChange={(value) => setPlatform(value)}>
    <MenuItem value="web">Web</MenuItem>
    <MenuItem value="android">Android</MenuItem>
    <MenuItem value="ios">iOS</MenuItem>
  </Select>
</PortalHost>
```

Same props, slots (`root`, `value`, `valueArea`, `valueGhost`, `listbox`) and owner state as the [web's](../../../react/src/Select/README.md).

## React Native

- **Decision: a field a finger presses.** The field is the platform `Pressable`, `role="combobox"` with `aria-expanded`, named by `aria-label` or by its `FormLabel` (`aria-labelledby`, unless `labelId` is given). A press opens the list, and another press closes it; it takes its accent while the list is open and while a finger holds it. A disabled field is faded, `aria-disabled`, and opens nothing.
- **Decision: the list is a `Popover` under the field.** The list is drawn into the app's [`PortalHost`](../Portal/README.md) by [`Popover`](../Popover/README.md): the field is measured where it sits in the window, the list placed under it - flipped above it for want of room - and at least as wide as it, on the field's `bg` and `borderRadius`. It is hidden until it is laid out. A press away from it closes it (`onClose`). Without a `PortalHost` it is drawn in place.
- **Decision: options are the `MenuItem`s' Pressables.** Each option is its `MenuItem`, a `Pressable` with `role="option"` and `aria-selected`, in a `ScrollView` at most 256 points tall; a phone has no `listbox` role, so the scroll view has `role="list"`, named as the field is. A press on an option chooses it: one closes the list, and with `multiple` the list stays open and a press toggles the option, ticked in its check column. `color` and `textColor` reach every row, a row's own winning.
- **Decision: touch, not keys.** A phone has no keyboard to walk a list with: the arrows, Home, End, Enter, Space and Escape have no form, and no row is highlighted.
- **Decision: `native` is this list.** A phone has no `<select>` of its own and React Native no picker: `native` is accepted and the list is the one above.
- The chosen label is drawn in one line of the field's color, a list of labels joined with `, ` in option order; without one, the `placeholder`. `renderValue` draws in its place. Without `autoWidth`, every label is laid out unseen and of no height above the value (`valueGhost`, hidden from the screen reader), so the field is as wide as its widest label and does not change width as the choice changes.
- `name` has no form to go to on a phone, and there is no `aria-describedby`: both are accepted and not used.
- The icon takes the field's `textColor` (a phone's `Icon` takes a text color, not the accent).
- `style`, `className` and the space and width props go to the field; `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
