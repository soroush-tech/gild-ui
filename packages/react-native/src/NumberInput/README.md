# NumberInput

A field for a number, as in `@gild-ui/react`: what is typed is the user's until it is settled, read and written in its locale, clamped to `min` and `max`, and stepped by buttons that repeat while held. In a `FormControl` it takes the field's state. Slots `root`, `input`, `content`, `spinButtons`, `increment` and `decrement`. **Client component.**

```tsx
import { useState } from 'react'
import { NumberInput } from '@gild-ui/react-native/NumberInput'

const [quantity, setQuantity] = useState<number | null>(1)
;<NumberInput
  value={quantity}
  onChange={setQuantity}
  min={0}
  max={99}
  incrementLabel="Increase"
  decrementLabel="Decrease"
  endContent="pcs"
/>
```

This is its own implementation of the same props: a `View` for the frame around the platform `TextInput`, and platform `Pressable`s for the step buttons. The state and the parsing are the web's (`useNumberInput`), and so is `useHoldRepeat`, exported here too.

## React Native

- The field is a `TextInput` on a numeric keyboard (`keyboardType="numeric"`, and `inputMode` `numeric` for whole numbers from 0 up, else `decimal`, as the web asks for).
- To the screen reader the field is a `spinbutton` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`; its `increment` and `decrement` actions (a swipe up or down) step it, as the arrow keys do on the web.
- A press of a step button steps at once and, held, again after a pause; a button goes off at its end of the range, faded. A press shows a tint of the `color`.
- `onChange` is called as the number is typed; `onChangeCommitted` when it is settled: on blur, on the keyboard's submit (the web's Enter), and on a step.
- The frame takes the focus color while the field has the focus; `error`, `disabled`, `fullWidth`, `variant` and `size` draw it as the web's do, in real values.
- `startContent` and `endContent` are drawn in a row at their edge; a text in them (a unit such as `px`) is in the field's color.
- In a `FormControl` it reads the field state through the web's `useFormControl`, and takes `aria-labelledby` of its `FormLabel` and `aria-describedby` of its `FormHelperText` while each is rendered.
- The glyphs of the step buttons are in the field's `textColor`, else `text.primary`: a phone's icon has no color to inherit.
- `data-testid` (its `testID`) and the `aria-*` attributes go to the field; `slotProps.root` puts one on the frame.
- Accepted and not used: `shouldScrubOnWheel` (a phone has no wheel), `name` (no form submits a phone's field), `className`, and the arrow, Home and End keys.
