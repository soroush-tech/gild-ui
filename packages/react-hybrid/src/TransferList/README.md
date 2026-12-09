# TransferList

Two lists, and the buttons that move the checked items from one to the other, written once for the web and
a phone. Client component.

```tsx
import { TransferList } from '@gild-ui/react-hybrid/TransferList'

;<TransferList
  items={[
    { value: 'apple', label: 'Apple' },
    { value: 'banana', label: 'Banana' },
    { value: 'date', label: 'Date', disabled: true },
  ]}
  value={chosen}
  onChange={setChosen}
  leftLabel="Choices"
  rightLabel="Chosen"
  moveRightLabel="Move the checked items right"
  moveLeftLabel="Move the checked items left"
/>
```

The props, slots (`root`, `list`, `header`, `title`, `count`, `items`, `item`, `controls`, `icon`) and owner
state of the [web's TransferList](../../../react/src/TransferList/README.md). Each row is a
[`Checkbox`](../Checkbox/README.md) named by its item's label; the value is the values on the right, the items
keep their own order on each side, and a disabled item stays where it is. With `hasSelectAll` each list's
header has a checkbox (all, some or none checked) and the count beside it; `shouldShowMoveAll` adds the
buttons that move every enabled item at once. Every name (the lists' titles, the four buttons) is yours. In a
[`FormControl`](../FormControl/README.md) it takes the field's size, color, error and disabled state, and its
`FormLabel` names the group. `theme.components.TransferList` styles the slots and sets the defaults of `size`,
`color`, `shouldShowMoveAll`, `hasSelectAll` and the four button labels.

Each list is a flat [`Paper`](../Paper/README.md) with a border (the error colour with `error`) and no padding
of its own: its header and its rows are padded. A row's checkbox fills the row and holds its padding, so a
press anywhere on the row toggles it. The rows scroll, 14rem tall on the web, 224 points on a phone. The move
buttons are outlined [`Button`](../Button/README.md)s named by their labels; their chevrons are as large as the
button's text (the web's `1em`), in its colour, and turn around right to left.

## On a phone

- The root is a row of the platform's views with `role="group"`, named by its `FormLabel`
  (`aria-labelledby`) while it is rendered. A phone has no `aria-describedby`: it is accepted and not used.
- A list's rows are in the platform's `ScrollView` with `role="list"`, named by the list's title
  (`aria-label`, and `aria-labelledby`, which Android reads); each row is a view with `role="listitem"`
  around its checkbox, whose label is the item's.
- The header's checkbox is named by the list's title (`aria-label`), and says `'mixed'` when some are
  checked.
- A phone has no hover: a row is not shaded under a finger; the checkbox shows the press.
- Right to left (`Direction`, or the app's direction), the chevrons turn around, as the lists swap sides.
- `className` and `data-*` (`data-side` on a list among them) are accepted and ignored; `data-testid` is
  `testID`. `style` takes entries of the hybrid `StyleSheet`.
- **Changed** from `@gild-ui/react-native`: the chevrons are the button's content (they were its
  `startIcon`), as large as its text (14 points at `md`, were the theme's icon size, 20) and in its colour
  (were the field's `textColor`, else the theme's accent text); the second of two overlaps the first by half
  of it (7 points at `md`, were 8). A row's checkbox fills the row and holds its padding (the row held it),
  so the whole row toggles. A row's checkbox is also named by its label through `aria-labelledby`, and the
  header's checkbox and the rows' list by their title through `aria-labelledby` too.

## On the web

- The header's checkbox and the rows' list are named by the list's title through `aria-labelledby`, as in
  `@gild-ui/react`, and are given the title as `aria-label` too, for a phone: the name a screen reader reads
  does not change.
- The padding of a row is its checkbox's own style, where `@gild-ui/react` gave it with the row's
  `& > label` selector: the look is the same, and the whole row still toggles.
- The chevrons are given the button's text size as a length (14 pixels at `md`), where `@gild-ui/react` gave
  them `1em`: the same size with the theme's text sizes.
