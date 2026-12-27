# Switch

A switch, written once for the web and a phone: its track and thumb, on or off, and its label; a press
toggles it. Client component.

```tsx
import { Switch } from '@gild-ui/react-hybrid/Switch'

;<Switch checked={isOn} onChange={(event) => setOn(event.target.checked)} color="primary">
  Wi-Fi
</Switch>
```

The props, slots (`root`, `input`, `track`, `thumb`, `label`) and owner state of the
[web's Switch](../../../react/src/Switch/README.md). On the web it is a `<label>` around a visually hidden
native checkbox with `role="switch"`, which holds the state (Space and Enter toggle it); the thumb moves with
a transform and a transition. Inside a [`FormControl`](../FormControl/README.md) it takes the field's `id`,
`disabled`, `size`, `color` and `textColor`. `style`, `className` and the style props go to the root;
`aria-*` and `data-*` to the element with the role.

On both platforms the thumb sits at the start of a track laid out in a row (a `rounded` track and thumb
take the theme's radius, kept under half of each side: by CSS `min()` on the web, in pixels on a phone), the pill of an `outside` track
is an element of its own (class `sw-pill`, in place of the track's `::before`), the marks of `marked` are
drawn with boxes and borders, and the thumb casts the controls' thumb shadow (`controlThumbShadowStyle`, a
RangeInput's thumb's too): three layers of `theme.shadow.color` on the web, as `@gild-ui/react`'s, the
theme's first elevation on a phone. On the web
this changes from `@gild-ui/react`: `edge` is `margin-inline-start` or `margin-inline-end`, and the thumb
moves toward the end of the track right to left too, turned around with the direction.
`theme.components.Switch.styleOverrides.input` styles the hidden input on the web; a phone has no input
(below).

## On a phone

- `theme.components.Switch.styleOverrides.input` is the web's alone: a phone has no input to style.
- The root is the platform's pressable, a switch to the screen reader: `role="switch"` and `aria-checked`. A
  phone has no `<input>`: the pressable is the element with the role, so the `aria-*` attributes and
  `data-testid` (as `testID`), and those of `slotProps.input`, are its own.
- Its state is `checked` when given, else its own, from `defaultChecked`, which each press toggles.
  `onChange` gets the press event with `event.target` (and `currentTarget`) as an input's: `{ checked, id }`.
- The thumb is laid out at the end of its track when checked, rather than moved by a transform: under
  `Direction` it starts on the right with no plugin. The platform animates the change of its frame (the
  layout transition of the motion driver, over the web's 150 ms, 300 ms inside), and the colours of the
  track and the thumb fade over the same time; with no driver, or for a user who asked for less motion, it
  moves at once. Its shadow is the platform's (elevation 1).
- An unchecked track with no `bg` (its own or the theme's) is `control.track`;
  with one, it is that surface, edged in `control.track` by a 1px border (the thumb drawn in by as much), and its
  thumb is `control.thumb`, whatever the color, its cross in `control.track`. Checked, the track is
  `palette[color].dark`, the thumb its `light` and the thumb's check its `contrastText` (`hasFixedTrack`
  and `hasFixedThumb` keep the track or the thumb as they are off, and with the track alone kept the thumb
  is `main`); `color` is
  `'default'` unless given, or set in the theme's `components.Switch.defaultProps`. The label is the
  field's `textColor`, else the theme's text color.
- With no label of its own, it is named by its field's [`FormLabel`](../FormLabel/README.md)
  (`aria-labelledby`), unless it has an `aria-labelledby` of its own.
- `required` has no form to go to on a phone. A phone has no Enter key, `aria-describedby` (accepted and not
  used) or focus ring; `disableRipple` is accepted and not used, as on the web.
