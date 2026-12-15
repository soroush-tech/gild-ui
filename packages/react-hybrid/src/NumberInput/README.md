# NumberInput

A field for a number, written once for the web and a phone: what is typed is the user's until it is settled,
read and written in its locale, clamped to `min` and `max`, and stepped by the keys, a phone's screen reader,
the mouse wheel and buttons that repeat while held. In a `FormControl` it takes the field's state. Client
component.

```tsx
import { useState } from 'react'
import { NumberInput } from '@gild-ui/react-hybrid/NumberInput'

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

The props, slots (`root`, `input`, `content`, `spinButtons`, `increment`, `decrement`) and owner state of the
[web's NumberInput](../../../react/src/NumberInput/README.md). `useHoldRepeat`, which repeats a step while a
button is held, is exported here too.

## On both platforms

- The field is a `spinbutton` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`, on a numeric keyboard
  (`inputMode` `numeric` for whole numbers from 0 up, else `decimal`).
- A press of a step button steps at once and, held, again after a pause; a press with none before it (a key's,
  or a screen reader's activation) steps once. A button goes off at its end of the range, faded, and stops
  repeating there. It tints with the `color` under the pointer and while pressed (**changed** on the web, which
  tinted under the pointer alone). It leaves the focus in the field and is out of the tab order.
- `onChange` is called as the number is typed; `onChangeCommitted` when it is settled: on blur, on the return
  key (Enter on the web), and on a step.
- A text in `startContent` or `endContent` (a unit such as `px`) is a text of its own in the field's colour; the
  web's was a plain node the content's `span` held.

## On the web

- The arrow keys step (Alt by the small step, Shift by the large one), Home and End go to the ends of the
  range, the wheel steps a focused field with `shouldScrubOnWheel`.
- With `name`, a hidden input carries the number to a form; a disabled field has none (the web's had one,
  disabled, which a form does not send either).
- The glyphs of the step buttons take the frame's colour, as before.

## On a phone

- The field is the platform's `TextInput`. Its screen reader's `increment` and `decrement` actions (a swipe up
  or down) step it, as the arrow keys do on the web; a hardware keyboard's arrow, Home and End keys step it as
  on the web, and the return key settles it.
- The frame takes the focus colour while the field has the focus, and so do the lines that divide the step
  buttons from the field (`@gild-ui/react-native`'s kept `border.light`).
- To the screen reader the field is named by the text of its `FormLabel` and hinted by its `FormHelperText`
  (a phone has no `aria-describedby`); `aria-labelledby` names it on Android.
- The glyphs of the step buttons are in the field's `textColor`, else `text.primary`: a phone's icon has no
  colour to inherit.
- **New:** the step buttons tint under a pointer (a tablet's), and their keyboard focus is the platform's.
- Accepted and not used: `shouldScrubOnWheel` (a phone has no wheel), `name` (no form submits a phone's field),
  `className` and `data-*` but `data-testid` (its `testID`, on the field). `style` takes entries of the hybrid
  `StyleSheet`.
