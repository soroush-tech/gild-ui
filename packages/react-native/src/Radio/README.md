# Radio

A radio, as in `@gild-ui/react`: its ring, chosen or not, and its label; a press chooses it. Inside a [`FormControl`](../FormControl/README.md) it takes the field's `id`, `disabled`, `size`, `color` and `textColor`. **Client component.**

```tsx
import { useState } from 'react'
import { Radio } from '@gild-ui/react-native/Radio'

const [fruit, setFruit] = useState('apple')

;['apple', 'pear'].map((each) => (
  <Radio key={each} value={each} checked={fruit === each} onChange={() => setFruit(each)}>
    {each}
  </Radio>
))
```

Same props, slots (`root`, `input`, `icon`, `label`) and owner state as the [web's](../../../react/src/Radio/README.md). This is its own implementation of the same props, over the platform views.

## React Native

- The root is a platform `Pressable`, a radio to the screen reader: `role="radio"` and `aria-checked`. A phone has no `<input>`: the `Pressable` is the element with the role, so the `data-*` and `aria-*` attributes, and those of `inputProps` and `slotProps.input`, are its own (an attribute of an input that is not one, `tabIndex`, has no phone form).
- A phone has no group by `name`, and no arrow keys between radios: a group is the app's, each radio `checked` by the value the app holds and set in `onChange`, as the web's controlled radios are. Without `checked`, a radio keeps its own state, chosen once pressed. Pressing a chosen radio does nothing, as on the web.
- `onChange` gets the press event with `event.target` (and `currentTarget`) as an input's: `{ checked: true, name, value, id }`.
- The ring is drawn with views - unchecked in `control.track`, whatever the color; chosen, the ring and its dot in `palette[color].main` - in a square of `theme.icon[size]`; `color` is `'default'` unless given, or set in the theme's `components.Radio.defaultProps`. `icon` and `checkedIcon` take the place of the drawing of their state.
- The label is a `Text` in the field's `textColor`, else in the theme's text color (`defaults.textColor`, else `text.initial`): a phone's text does not take its parent's color.
- With no label of its own, it is named by its field's [`FormLabel`](../FormLabel/README.md) (`aria-labelledby`), unless it has an `aria-labelledby` of its own.
- `name`, `value` and `required` have no form to go to on a phone: they reach `onChange`. A phone has no `aria-describedby` (accepted and not used), focus ring or transition; `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
