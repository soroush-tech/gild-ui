# TransferList

A transfer list, as in `@gild-ui/react`: two lists, and the buttons that move the checked items from one to the other. Each row is a `Checkbox` with the item's label, so a press on the row toggles it. The value is the values on the right; the items keep their own order on each side, and a disabled item stays where it is. With `hasSelectAll` each list's header has a checkbox - all, some or none checked - and the count beside it; `shouldShowMoveAll` adds the buttons that move every enabled item at once. Every name - the lists' titles, the four buttons - is yours: no built-in English. In a `FormControl` it takes the field's size, color, error and disabled state, and its `FormLabel` names the group.

```tsx
import { TransferList } from '@gild-ui/react-native/TransferList'

;<TransferList
  items={[
    { value: 'a', label: 'Apple' },
    { value: 'b', label: 'Banana' },
  ]}
  leftLabel="Choices"
  rightLabel="Chosen"
  moveRightLabel="Move right"
  moveLeftLabel="Move left"
  onChange={setChosen}
/>
```

Same props, slots and owner state as the [web's](../../../react/src/TransferList/README.md). `theme.components.TransferList` styles the slots and sets the defaults of `size`, `color`, `shouldShowMoveAll`, `hasSelectAll` and the four button labels.

## React Native

- The root is a row of the platform `View` with `role="group"`: the two lists, each a flat [`Paper`](../Paper/README.md) with a border (the error color with `error`), and the column of buttons between them.
- A list's rows are in a platform `ScrollView` 224 points tall (the web's 14rem) with `role="list"`, named by the list's title (`aria-label`); each row is a `View` with `role="listitem"` around a [`Checkbox`](../Checkbox/README.md) whose label is the item's, which a screen reader reads as its name.
- The header's checkbox is named by the list's title (`aria-label`), and says `'mixed'` when some are checked.
- The buttons are outlined [`Button`](../Button/README.md)s named by their labels, their chevrons drawn as the button's icon in the field's text color, else the theme's accent text. Right to left (the `rtl()` plugin), the chevrons turn around, as the lists do.
- A phone has no hover: a row is not shaded under a finger.
- A phone has no `<label for>` and no `aria-describedby`: the group names itself by its `FormLabel` (`aria-labelledby`) while it is rendered; `aria-describedby` is accepted and not used.
- `style`, `className`, the space props, `data-testid` (as `testID`) and `aria-*` go to the root.
