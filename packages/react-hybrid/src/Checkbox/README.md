# Checkbox

A checkbox, written once for the web and a phone: its box, unchecked, checked or indeterminate, and its
label; a press toggles it. Client component.

```tsx
import { Checkbox } from '@gild-ui/react-hybrid/Checkbox'

;<Checkbox checked={accepted} onChange={(event) => setAccepted(event.target.checked)}>
  I accept the terms
</Checkbox>
```

The props, slots (`root`, `input`, `icon`, `label`) and owner state of the
[web's Checkbox](../../../react/src/Checkbox/README.md). On the web it is a `<label>` around a visually hidden
native checkbox, which holds the state, so the form (`name`, `value`, `required`, `reset()`), the keyboard and
the screen reader work as the platform's. Inside a [`FormControl`](../FormControl/README.md) it takes the
field's `id`, `disabled`, `size`, `fullWidth`, `color` and `textColor`. `style`, `className` and the style
props go to the root; `aria-*` and `data-*` to the element with the role.

The box and its marks are drawn with boxes and borders on both platforms (a frame; filled, with a check or a
dash), in a square of `theme.icon[size]`: on the web they take the place of the SVG icons of
`@gild-ui/react`, close but not identical to them. `icon` and `checkedIcon` take the place of the drawing of
their state; the indeterminate state is always the dash. The frame is `control.track`, whatever the
color; checked or indeterminate, the box is filled in `palette[color].main`, its check or dash in its
`contrastText`, and a custom icon inherits the colour of its state on the web. `color` is `'default'`
unless given, or set in the theme's `components.Checkbox.defaultProps`. The label is drawn in the
field's `textColor`, else in the theme's text color, on both platforms. `theme.components.Checkbox.styleOverrides.input` styles the
hidden input on the web, as `slotProps.input` does; a phone has no input (below).

## On a phone

- `theme.components.Checkbox.styleOverrides.input` is the web's alone: a phone has no input to style.
- The root is the platform's pressable, a checkbox to the screen reader: `role="checkbox"` and
  `aria-checked` (`'mixed'` when indeterminate). A phone has no `<input>`: the pressable is the element with
  the role, so the `aria-*` attributes and `data-testid` (as `testID`), and those of `slotProps.input`, are
  its own; other `data-*` attributes, `className` and the `style` of `slotProps.input` have no element to go
  to.
- Its state is `checked` when given, else its own, from `defaultChecked`, which each press toggles (a press
  on an indeterminate checkbox checks it, as a click does on the web). `onChange` gets the press event with
  `event.target` (and `currentTarget`) as an input's: `{ checked, name, value, id }`.
- The box sits at the start of its column, or stretches across it with `fullWidth`.
- With no label of its own, it is named by its field's [`FormLabel`](../FormLabel/README.md)
  (`aria-labelledby`), unless it has an `aria-labelledby` of its own.
- `name`, `value` and `required` have no form to go to: they reach `onChange`. A phone has no
  `aria-describedby` (accepted and not used), focus ring or color transition.
