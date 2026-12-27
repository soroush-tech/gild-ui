# Radio

A radio, written once for the web and a phone: its ring, chosen or not, and its label; a press chooses it.
Client component.

```tsx
import { Radio } from '@gild-ui/react-hybrid/Radio'

;['apple', 'pear'].map((each) => (
  <Radio
    key={each}
    name="fruit"
    value={each}
    checked={fruit === each}
    onChange={() => setFruit(each)}
  >
    {each}
  </Radio>
))
```

The props, slots (`root`, `input`, `icon`, `label`) and owner state of the
[web's Radio](../../../react/src/Radio/README.md). On the web it is a `<label>` around a visually hidden native
radio, grouped with the others of its `name`: choosing one unchecks the others, and the arrow keys move
between them, as the platform's. Inside a [`FormControl`](../FormControl/README.md) it takes the field's `id`,
`disabled`, `size`, `color` and `textColor`. `style`, `className` and the style props go to the root;
`aria-*`, `data-*` and `inputProps` to the element with the role.

The ring and its dot are drawn with boxes and borders on both platforms, in a square of `theme.icon[size]`:
on the web they take the place of the SVG icons of `@gild-ui/react`, close but not identical to them. `icon`
and `checkedIcon` take the place of the drawing of their state. The ring is `control.track`, whatever the
color; chosen, the ring and its dot are `palette[color].main`, and a custom icon inherits the colour of
its state on the web. `color` is `'default'` unless given, or set in the theme's
`components.Radio.defaultProps`. The label is drawn in the field's `textColor`, else in the theme's text
color, on both platforms. `theme.components.Radio.styleOverrides.input`
styles the hidden input on the web, as `slotProps.input` does; a phone has no input (below).

## On a phone

- `theme.components.Radio.styleOverrides.input` is the web's alone: a phone has no input to style.
- The root is the platform's pressable, a radio to the screen reader: `role="radio"` and `aria-checked`. A
  phone has no `<input>`: the pressable is the element with the role, so the `aria-*` attributes and
  `data-testid` (as `testID`) of the props, `inputProps` and `slotProps.input` are its own; an input's other
  attributes (`tabIndex`) have no phone form.
- **A phone has no group by `name`**, and no arrow keys between radios: a group is the app's, each radio
  `checked` by the value the app holds and set in `onChange`, as the web's controlled radios are. Without
  `checked`, a radio keeps its own state, chosen once pressed, and two radios of one `name` stay chosen
  each. Pressing a chosen radio does nothing, as on the web.
- `onChange` gets the press event with `event.target` (and `currentTarget`) as an input's:
  `{ checked: true, name, value, id }`.
- With no label of its own, it is named by its field's [`FormLabel`](../FormLabel/README.md)
  (`aria-labelledby`), unless it has an `aria-labelledby` of its own.
- `name`, `value` and `required` have no form to go to: they reach `onChange`. A phone has no
  `aria-describedby` (accepted and not used), focus ring or color transition.
