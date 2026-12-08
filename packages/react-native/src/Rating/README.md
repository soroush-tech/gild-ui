# Rating

A rating, as in `@gild-ui/react`: a row of stars the user sets with a press, or, `readOnly`, shows. Halves and finer steps with `precision`; a press on the chosen step clears it. In a `FormControl` it takes the field's state. Slots `root`, `item`, `icon`, `decimal` and `input`. **Client component.**

```tsx
import { useState } from 'react'
import { Rating } from '@gild-ui/react-native/Rating'

const [score, setScore] = useState<number | null>(3)
;<Rating value={score} onChange={(_, value) => setScore(value)} precision={0.5} />
```

This is its own implementation of the same props: a row of views, each a star of the theme's icon size with a platform `Pressable` over each of its steps.

## React Native

- To the screen reader the row is one adjustable element (`accessibilityRole="adjustable"`), its value the rating (`aria-valuenow`, from `0` to `max`, and `aria-valuetext` by `getLabelText`). Its `increment` and `decrement` actions (a swipe up or down) step it by the precision, as the arrow keys move between the web's radios; below the first step is none only when `emptyLabelText` names it, which is then the value's text. The stars themselves are hidden from it.
- Each star has one `Pressable` over each of its steps, placed from the start edge: the whole star, or its halves at a `precision` of `0.5`. Right to left they turn around with the row. A star partly covered is drawn empty with its filled part over it (slot `decimal`).
- `onChange` gets the press event and the rating (`null` when cleared). A phone has no hover: `onChangeActive` tells the step under the finger while it is down (`-1` when it lifts), and that star grows, as the web's hovered one does.
- The stars are drawn in the palette's `color` (default `warning`), the empty ones in `text.disabled`, or the error color in `error`; `icon` and `emptyIcon` replace them.
- A read-only rating is one image (`role="img"`) named by its rating; a disabled one is faded and takes no press nor action.
- In a `FormControl` it reads the field state through the web's `useFormControl`; the row takes `aria-labelledby` of its `FormLabel` and `aria-describedby` of its `FormHelperText` while each is rendered.
- `data-testid` (its `testID`), the `aria-*` attributes, `style` and the style props go to the row.
- Accepted and not used: `name` (no form submits a phone's rating) and `className`; the slot `text` has nothing to land on, a step being named by its `aria-label`.
