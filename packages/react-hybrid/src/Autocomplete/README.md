# Autocomplete

A field whose text finds an option in a list, written once for the web and a phone. Client component.

```tsx
import { Autocomplete } from '@gild-ui/react-hybrid/Autocomplete'

;<Autocomplete
  options={['Berlin', 'Lisbon', 'Oslo']}
  aria-label="City"
  noOptionsText="No city matches"
  onChange={(event, city) => setCity(city)}
/>
```

The props, slots (`root`, `tags`, `input`, `clearIndicator`, `popupIndicator`, `popup`, `listbox`, `group`,
`groupLabel`, `groupItems`, `option`, `status`) and owner state of the
[web's Autocomplete](../../../react/src/Autocomplete/README.md). Typing narrows the list, a press chooses;
`multiple` shows the choice as [`Chip`](../Chip/README.md)s, and `shouldAllowFreeText` takes what is typed as
a value. Inside a [`FormControl`](../FormControl/README.md) its `FormLabel` names it, and its size, color,
error and disabled state apply. The words (clear, open, close, loading, nothing found) are yours: no
built-in English. `style`, `className` and the space and width props go to the frame; `id`, `aria-*` and
`data-*` to the field; `slotProps.root` puts one on the frame.

## On both platforms

- The list is drawn over the page (a [`Portal`](../Portal/README.md); on a phone the app's `PortalHost`),
  under the field along its start edge, flipped for want of room, as wide as the field at the least. It has
  no backdrop and traps no focus: the field keeps the focus while the list is open.
- The options are pressables with `role="option"` and `aria-selected`, in a list that scrolls past 16rem
  (256 points on a phone). A group's options have `role="group"`, named by its heading.
- The pointer over an option highlights it, and the return key chooses the highlighted option, or takes the
  typed text with `shouldAllowFreeText`. Backspace in an empty multiple field takes the last chip off.
  Leaving the field puts the chosen label back, or takes free text.
- An option is shaded while it is pressed. **Change from `@gild-ui/react`:** the web's option was shaded only
  while highlighted.
- In a `FormControl`, the list is named by its `FormLabel` (`aria-labelledby`) unless `aria-labelledby` is
  given. **Change from `@gild-ui/react`:** the web's list was named by `aria-label` and `aria-labelledby`
  alone.

## On the web

- As in `@gild-ui/react`: ArrowDown and ArrowUp open the list and step through it (`aria-activedescendant`),
  the highlighted option kept in view; Home and End go to the ends while it is walked; Escape closes it. A
  press of the list keeps the focus in the field.
- **Change from `@gild-ui/react`:** the list is a box with `role="listbox"`, its options, groups and status
  boxes with their roles, no longer `ul` and `li`. The pointer highlights an option as it enters it (it was
  as it moved over it).
- **Change from `@gild-ui/react`:** a press of the mouse anywhere in the frame but on the field (a gap, a
  chip, a chip's or the clear control) keeps the focus in the field and puts it there; a chip's and the
  clear control no longer take it first, which closed the list and put back (or took) the typed text before
  the press.

## On a phone

- The frame is the platform's view, a row that wraps around the chips of a multiple field, the platform's text
  input (`role="combobox"`, `aria-expanded`) and its two controls, pressables named by `clearLabel` and by
  `openLabel` or `closeLabel` (hidden from the screen reader without a name). The frame takes the focus
  color while the field has the focus; the field's text and its icons are in its color (its `textColor`,
  else the accent color's `main`), the placeholder at half of it.
- The list is laid in a view over the `PortalHost`'s layer, which lets a press through where the list is not;
  the field and the layer are measured in the window, so the list is placed in the layer's coordinates,
  again when either is laid out again, and see-through until it is placed. `layer` is its stacking there.
  Without a `PortalHost` it is drawn in place.
- The options are in a scroll view that lets a press reach them while the keyboard is up
  (`keyboardShouldPersistTaps="handled"`). A phone has no `listbox` role: the scroll view has `role="list"`.
  Their text is in the theme's text color, the chosen one semi-bold, from a scope (a phone's text inherits
  nothing).
- A phone reports no arrow keys, Home, End or Escape: the keys walk nothing, and only a pointer device's
  hover highlights an option (`renderOption` is told `isHighlighted: false` otherwise). The arrow opens and
  closes the list, without the keyboard; typing opens it. The keyboard's submit is the return key, and its
  Backspace is the web's.
- **Change from `@gild-ui/react-native`:** the list no longer opens when the field takes the focus, as on the
  web: it opens as the field is typed in, and on the arrow. A pointer device's hover highlights an option,
  which the submit then chooses.
- **Change from `@gild-ui/react-native`:** right to left (`I18nManager.isRTL`), the list ends at the field's
  right edge, and is flipped above the field for want of room below.
- A phone has no `<label for>` and no `aria-describedby`: in a `FormControl` its screen reader names the field
  by its `FormLabel`'s text (and, on Android, its id) and reads its `FormHelperText`'s text as a hint. An own
  `aria-label` or `aria-labelledby` wins.
- Accepted and not used: `name`, `required` (but its `aria-required`), `aria-describedby` and `className`.
  `data-testid` is `testID`. The list's shadow is the platform's (iOS's shadow, Android's `elevation`).
