# RangeInput

A slider, as in `@gild-ui/react`: one value on a range, or two or more thumbs for a range of values, pressed and dragged by a finger. Marks and their labels, a value label, a vertical layout, and a track drawn, not drawn or inverted. In a `FormControl` it takes the field's state. Slots `root`, `rail`, `track`, `thumb`, `mark`, `markLabel` and `valueLabel`. **Client component.**

```tsx
import { useState } from 'react'
import { RangeInput } from '@gild-ui/react-native/RangeInput'

const [price, setPrice] = useState<number | number[]>([20, 80])
;<RangeInput
  value={price}
  onChange={(_, value) => setPrice(value)}
  step={10}
  marks
  getAriaLabel={(index) => (index === 0 ? 'Minimum price' : 'Maximum price')}
/>
```

This is its own implementation of the same props, drawn with views; the values, the steps, the marks and the passing of the thumbs are the web's (`@gild-ui/shared`).

## React Native

- A finger takes the slider through the gesture responder of its root: a press sets the value under it on the nearest thumb (a tie goes to the thumb used last), a drag keeps that thumb until the finger lifts, and the slider keeps the finger from a scroll around it. `onChange` is called as the value changes, its event's `target` being `{ value, name }` as on the web; `onChangeCommitted` when the finger lifts.
- To the screen reader each thumb is an adjustable element (`accessibilityRole="adjustable"`) with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` (the scaled value) and `aria-valuetext` (`getAriaValueText`), named by `getAriaLabel`, else `aria-label`. Its `increment` and `decrement` actions (a swipe up or down) step it as the web's arrow keys do: by `step`, or to the next mark with no step, a thumb passing its neighbour or not by `shouldSwapThumbs`; each commits at once.
- The thumbs, the track and the marks are placed from the start edge (from the bottom when vertical), so right to left they turn around with the layout; the slider reads its direction from where its start edge lays out, and counts a press from the right then.
- A horizontal slider stretches along its row; a vertical one is `12rem` high. The thumbs hang half their width over the ends, and the root keeps that room.
- The rail is `theme.control.track` where the track is not, as on the web, and each thumb casts the shadow of a Switch's thumb (the first elevation; it does not clip, so iOS draws it). The pressed thumb takes a ring of its color and is over the others; with `valueLabel="auto"` its label shows while it is pressed (a phone has no hover nor focus ring), with `"on"` always. A mark's label is centered under it in a box three thumbs wide.
- In a `FormControl` it reads the field state through the web's `useFormControl`: the first thumb takes the id, each is named by the `FormLabel` (`aria-labelledby`) and described by the `FormHelperText` while each is rendered.
- `data-testid` (its `testID`) and `id` go to the first thumb, the `aria-*` attributes to every thumb; `style` and the style props go to the root.
- `name` is the name of the change's `target`; no form submits a phone's slider.
- Accepted and not used: `shiftStep` (no Page keys on a phone), `className`, and the slot `input`, there being no native input.
