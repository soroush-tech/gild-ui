# Rating

A rating, written once for the web and a phone: a row of icons the user sets with a press, or, `readOnly`,
shows. Client component.

```tsx
import { Rating } from '@gild-ui/react-hybrid/Rating'

;<Rating value={score} onChange={(_, next) => setScore(next)} precision={0.5} />
```

The props, slots (`root`, `item`, `icon`, `decimal`, `input`, `text`) and owner state of the
[web's Rating](../../../react/src/Rating/README.md). Pressing the chosen step clears it. In a
[`FormControl`](../FormControl/README.md) it takes the field's size, color, error and disabled state, and its
`FormLabel` names it. Theme defaults come from `theme.components.Rating.defaultProps`.

On both platforms each item is the room of an icon of `theme.icon[size]`, drawn empty with its filled part
over it from its start edge (slot `decimal`: the whole icon, a part of it at a `precision` below 1, or none),
and a step is laid over each part of it a press chooses. On the web each step is a `<label>` round a visually
hidden radio and its name (slot `text`), in a `role="radiogroup"`, so the keys, the screen reader and the
form (`name`) work as the platform's; the mouse previews the step under it, counted from the start edge. This
changes from `@gild-ui/react`: the slot `item` is the room of an icon, not the label of a step; a part of an
icon is drawn by the fill over it, not by clipping the step's label; and the "no rating" radio of
`emptyLabelText` is a step over the whole row, which takes `theme.components.Rating.styleOverrides.emptyLabel`.
The theme's looks of the slots `input`, `text` and `emptyLabel` are the web's alone: a phone has none of
those elements.

## On a phone

- To the screen reader the row is one adjustable element (`accessibilityRole="adjustable"`), its value the
  rating (`aria-valuenow`, from `0` to `max`, and `aria-valuetext` by `getLabelText`). Its `increment` and
  `decrement` actions (a swipe up or down) step it by the precision, as the arrow keys move between the
  web's radios; below the first step is none only when `emptyLabelText` names it, which is then the value's
  text. The items are hidden from it.
- Each step is the platform's pressable, named by `getLabelText` (`aria-label`): the whole star, or its halves
  at a `precision` of `0.5`. Right to left they turn around with the row.
- A phone has no hover: `onChangeActive` tells the step under the finger while it is down (`-1` when it
  lifts), and that star grows over 200 ms (by the motion driver), as the web's hovered one does. A hardware keyboard's focus on a step shows
  it, as the web's focused radio does.
- `onChange` gets the press event, or the screen reader's action, and the rating (`null` when cleared).
- A read-only rating is one image (`role="img"`) named by its rating; a disabled one is faded, and its steps
  and actions do nothing.
- `name`, `className`, the slot `text`, and of the slot `input` all but its `aria-*` attributes and
  `data-testid`, have no element or form to go to on a phone.
