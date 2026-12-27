# Checkbox

A checkbox, as in `@gild-ui/react`: its box, unchecked, checked or indeterminate, and its label; a press toggles it. Inside a [`FormControl`](../FormControl/README.md) it takes the field's `id`, `disabled`, `size`, `fullWidth`, `color` and `textColor`. **Client component.**

```tsx
import { useState } from 'react'
import { Checkbox } from '@gild-ui/react-native/Checkbox'

const [accepted, setAccepted] = useState(false)

;<Checkbox checked={accepted} onChange={(event) => setAccepted(event.target.checked)}>
  I accept the terms
</Checkbox>
```

Same props, slots (`root`, `input`, `icon`, `label`) and owner state as the [web's](../../../react/src/Checkbox/README.md). This is its own implementation of the same props, over the platform views.

## React Native

- The root is a platform `Pressable`, a checkbox to the screen reader: `role="checkbox"` and `aria-checked` (`'mixed'` when indeterminate). A phone has no `<input>`: the `Pressable` is the element with the role, so the `data-*` and `aria-*` attributes, and those of `slotProps.input` (its `style` and `className` have no element to go to), are its own.
- Its state is `checked` when given, else its own, from `defaultChecked`, which each press toggles. `onChange` gets the press event with `event.target` (and `currentTarget`) as an input's: `{ checked, name, value, id }`.
- The box is drawn with views - unchecked, a frame in `control.track`, whatever the color; checked or indeterminate, filled in `palette[color].main` with a check mark or a dash in its `contrastText` - in a square of `theme.icon[size]`; `color` is `'default'` unless given, or set in the theme's `components.Checkbox.defaultProps`. `icon` and `checkedIcon` take the place of the drawing of their state; the indeterminate state is always the dash, as on the web.
- The label is a `Text` in the field's `textColor`, else in the theme's text color (`defaults.textColor`, else `text.initial`): a phone's text does not take its parent's color.
- With no label of its own, it is named by its field's [`FormLabel`](../FormLabel/README.md) (`aria-labelledby`), unless it has an `aria-labelledby` of its own.
- `name`, `value` and `required` have no form to go to on a phone: they reach `onChange`. A phone has no `aria-describedby` (accepted and not used), focus ring or transition; `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
