# RangeInput

A slider, written once for the web and a phone: one value on a range, or two or more thumbs for a range of
values. Marks and their labels, a value label, a vertical layout, and a track drawn, not drawn or inverted.
In a `FormControl` it takes the field's state. Client component.

```tsx
import { useState } from 'react'
import { RangeInput } from '@gild-ui/react-hybrid/RangeInput'

const [price, setPrice] = useState<number | number[]>([20, 80])
;<RangeInput
  value={price}
  onChange={(_, value) => setPrice(value)}
  step={10}
  marks
  getAriaLabel={(index) => (index === 0 ? 'Minimum price' : 'Maximum price')}
/>
```

The props, slots (`root`, `rail`, `track`, `mark`, `markLabel`, `thumb`, `input`, `valueLabel`) and owner state
of the [web's RangeInput](../../../react/src/RangeInput/README.md).

## On both platforms

- A press on the root sets the value under it on the nearest thumb (a tie goes to the thumb used last), and a
  drag keeps that thumb until it is released: the pointer on the web, which the slider captures, a finger on
  a phone, which no scroll around the slider takes over. `onChange` is called as the value changes, its
  event's `target` (and `currentTarget`) being `{ value, name }`; `onChangeCommitted` on release.
- The thumbs, the track and the marks are placed from the start edge (from the bottom when vertical), so
  right to left they turn around with the layout, and a press is counted from the right.
- The thumbs and the track follow a drag through a live value on the web, which writes no rule as they move,
  and through a percent on a phone.
- The value label is always there (but with `valueLabel="off"`), shown while its thumb is pressed, or always
  with `"on"`; its text is a text of its own, in the contrast colour of `color`.

## On the web

- Each thumb's input is a native `<input type="range">` no one sees, for the keys (the arrows, Page Up and
  Down, Home, End, Shift), assistive technology and forms (`name`).
- **Changed:** the ring of a pressed thumb, and the one under the pointer, is an outline of its tint where it
  was a shadow, of the same size; while the keyboard has the focus, the focus ring is drawn in its place.
- With `valueLabel="auto"`, the label also shows under the pointer and while its thumb has the focus, by
  CSS.

## On a phone

- Each thumb has a view over it that the screen reader adjusts (`accessibilityRole="adjustable"`), with
  `aria-valuemin`, `aria-valuemax`, `aria-valuenow` (the scaled value) and `aria-valuetext`
  (`getAriaValueText`), named by `getAriaLabel`, else `aria-label`, else the text of the `FormLabel` (**new**),
  and by the `FormLabel` (`aria-labelledby`). Its `increment` and `decrement` actions step it as the web's
  `ArrowUp` and `ArrowDown` keys do: by `step`, or to the next mark with no step, passing its neighbour or not
  by `shouldSwapThumbs`; each commits at once. None while disabled.
- **Changed:** `data-testid` (its `testID`) and `id` go to the first thumb's adjustable view, the `aria-*`
  attributes to every one, as the web gives them to the inputs; `@gild-ui/react-native` gave them to the
  thumb itself. `slotProps.input` styles that view (it was ignored).
- The slider reads its direction from where a view at its start edge lays out, so a `Direction` around it
  counts too.
- A horizontal slider stretches along its row; a vertical one is `12rem` (192 points) high. The thumbs hang
  half their side over the ends, and the root keeps that room.
- The rail is `theme.control.track` where the track is not, and each thumb casts the shadow of a Switch's
  thumb (the first elevation; it does not clip, so iOS draws it). The pressed thumb takes a ring of its tint,
  as a border, and is over the others; with `valueLabel="auto"`
  its label shows while it is pressed (a phone has no hover nor focus ring).
- **Changed:** a mark's label is a thumb's side under the rail, as on the web (`@gild-ui/react-native`'s was
  half of it), centred in a box three thumbs wide.
- `name` is the name of the change's `target`; no form submits a phone's slider.
- Accepted and not used: `shiftStep` (no Page keys on a phone), `aria-describedby` and `aria-invalid` (a
  phone's screen reader has neither), `className` and `data-*` but `data-testid`. `style` takes entries of the
  hybrid `StyleSheet`.
