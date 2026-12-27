# Switch

A switch, as in `@gild-ui/react`: a track with its thumb, on or off, and its label; a press toggles it. Its variant is `outside` (the thumb over a thinner track) or `inside` (the thumb in the track), the theme's `switchVariant` by default; its `shape` is `pill` (a pill and a circle) or `rounded` (the theme's radius, kept under half of each side (on a phone, from the theme's radius as a number)), in the web's sizes and colors; `marked` draws a check and a cross, in the thumb outside and on the track inside. Inside a [`FormControl`](../FormControl/README.md) it takes the field's `id`, `disabled`, `size`, `color` and `textColor`. **Client component.**

```tsx
import { useState } from 'react'
import { Switch } from '@gild-ui/react-native/Switch'

const [wifi, setWifi] = useState(true)

;<Switch checked={wifi} onChange={(event) => setWifi(event.target.checked)} marked>
  Wi-Fi
</Switch>
```

Same props, slots (`root`, `input`, `track`, `thumb`, `label`) and owner state as the [web's](../../../react/src/Switch/README.md). This is its own implementation of the same props, over the platform views.

## React Native

- The root is a platform `Pressable`, a switch to the screen reader: `role="switch"` and `aria-checked`. A phone has no `<input>`: the `Pressable` is the element with the role, so the `data-*` and `aria-*` attributes, and those of `slotProps.input` (its `style` and `className` have no element to go to), are its own.
- Its state is `checked` when given, else its own, from `defaultChecked`, which each press toggles. `onChange` gets the press event with `event.target` (and `currentTarget`) as an input's: `{ checked, id }`.
- The thumb sits at the start of the track and at its end when checked, laid out by the track rather than moved by a transform: under `Direction` it starts on the right with no plugin. The platform animates its move, a change of its frame, with the layout transition of the motion driver (react-native-reanimated) over the web's time (150 ms, 300 ms inside), and the colours of the track and the thumb fade over the same time; with no driver, or for a user who asked for less motion, it moves at once. Its shadow is the platform's (elevation 1), and it cuts nothing off, so iOS draws it.
- An unchecked track with no `bg` (its own or the theme's) is `control.track`, as on the web; with one, it is that surface, edged in `control.track` by a 1px border (the thumb drawn in by as much). Off, whatever the color, the thumb is `control.thumb`, its cross in `control.track`. On, the track is `palette[color].dark` and the thumb its `light`, the thumb's check in `contrastText` (`hasFixedTrack` and `hasFixedThumb` keep the track or the thumb as they are off, and with the track alone kept the thumb is `main`); `color` is `'default'` unless given, or set in the theme's `components.Switch.defaultProps`.
- The marks are drawn with views; `icon` and `checkedIcon` take the place of the thumb's mark of their state. `edge` pulls the switch to its start or its end (`marginStart`, `marginEnd`).
- The label is a `Text` in the field's `textColor`, else in the theme's text color (`defaults.textColor`, else `text.initial`): a phone's text does not take its parent's color.
- With no label of its own, it is named by its field's [`FormLabel`](../FormLabel/README.md) (`aria-labelledby`), unless it has an `aria-labelledby` of its own.
- `required` has no form to go to on a phone. A phone has no Enter key, `aria-describedby` (accepted and not used) or focus ring; `disableRipple` is accepted and not used, as on the web; `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
