# Autocomplete

A field whose text finds an option in a list, as in `@gild-ui/react`: typing narrows the list, a press chooses. It chooses one option, or several with `multiple` - each shown as a `Chip` - or, with `shouldAllowFreeText`, takes what is typed as a value. In a `FormControl` its `FormLabel` names it, and its size, color, error and disabled state apply. The words - clear, open, close, loading, nothing found - are yours: no built-in English.

```tsx
import { Autocomplete } from '@gild-ui/react-native/Autocomplete'
import { PortalHost } from '@gild-ui/react-native/Portal'

// Once, at the root of the app, inside its ThemeProvider: the list is drawn there.
;<PortalHost>
  <Autocomplete
    options={['Berlin', 'Lisbon', 'Oslo']}
    aria-label="City"
    noOptionsText="No city matches"
    onChange={(event, city) => setCity(city)}
  />
</PortalHost>
```

Same props, slots and owner state as the [web's](../../../react/src/Autocomplete/README.md). `theme.components.Autocomplete` styles the slots and sets the defaults of `variant`, `size`, `color`, `textColor`, `borderRadius`, `bg`, `layer`, `shouldAllowFreeText` and the words.

## React Native

- The frame is a platform `View`, a row that wraps, around the chips of a multiple field, the platform `TextInput` (`role="combobox"`, `aria-expanded`) and its two controls, `Pressable`s named by `clearLabel` and by `openLabel` or `closeLabel` (hidden from the screen reader without a name). The frame takes the focus color while the field has the focus.
- The list is drawn into the app's [`PortalHost`](../Portal/README.md), over the screens, under the field: the field and the host's layer are each measured in the window (`measureInWindow`), so the list is placed in the layer's coordinates, as wide as the field at the least, and placed again when either is laid out again. It is hidden until it is measured. Without a `PortalHost` it is drawn in place. `layer` is its stacking in the host.
- The options are `Pressable`s with `role="option"` and `aria-selected`, in a `ScrollView` at most 256 points tall that lets a press reach them while the keyboard is up (`keyboardShouldPersistTaps="handled"`). A phone has no `listbox` role: the scroll view has `role="list"`, named as the field is. A group's options have `role="group"`, named by its heading.
- A phone has no arrow keys, Home, End or Escape, and no pointer to hover with: there is no highlighted option. The list opens when the field takes the focus and as it is typed in, and the arrow opens and closes it; a press on an option chooses it. `renderOption` is told `isHighlighted: false`. The keyboard's submit takes the typed text with `shouldAllowFreeText`, and its Backspace in an empty multiple field takes the last chip off. Leaving the field puts the chosen label back, or takes free text.
- A press on an option is the event `onChange` is given; the typed text is `event.target.value` of the field's change.
- A chip is removed by its own control, named by `getRemoveLabel`; it has no Backspace or Delete key of its own on a phone.
- A phone has no `<label for>` and no `aria-describedby`: the field names itself by its `FormLabel` (`aria-labelledby`) while it is rendered; `aria-describedby` is accepted and not used. `name` has no form to go to, and `required` only says `aria-required`: both are accepted.
- `style`, `className` and the space and width props go to the frame; `data-testid` (as `testID`) and `aria-*` go to the field.
