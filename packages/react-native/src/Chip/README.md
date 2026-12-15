# Chip

A compact tag, as in `@gild-ui/react`: a label, an optional icon or avatar, and - given `onClick` - a button, and - given `onDelete` - a delete control. Every text is yours: the label, and the delete control's name (`deleteLabel`) - no built-in English. **Client component** (the platform has no server).

```tsx
import { Chip } from '@gild-ui/react-native/Chip'

;<Chip label="Design" color="primary" />
;<Chip label="Design" onClick={open} />
;<Chip label="Design" onDelete={remove} deleteLabel="Remove Design" />
```

Same props, slots (`root`, `body`, `label`, `icon`, `avatar`, `deleteIcon`) and owner state as the [web's](../../../react/src/Chip/README.md). This is its own implementation of the same props, for its body and its text.

## React Native

- The root is a row of the platform `View` the size of its content (`alignSelf: 'flex-start'`, as the web's `inline-flex`), with the padding of its `size` and the colors of the web's: its color's `main` filled, or a border and a text of its color (`border.default` and `text.initial` for `'default'`); a `'text'` chip keeps the border, not drawn. Disabled, it is half opaque and takes no touch.
- The body is a platform `Pressable` with `role="button"` when the chip has `onClick`, which a press calls, and a `View` when it has none.
- The label is a platform `Text` on one line, cut at its end (`numberOfLines={1}`), in the chip's text color and the font size of its `size`: a phone's text does not inherit them from a view.
- The delete control is a platform `Pressable` with `role="button"` and `deleteLabel` as its `aria-label`, its icon drawn in the chip's text color; it is less opaque until a finger holds it (the web's hover). A phone has no Backspace or Delete key on a chip and no tab order: the control is how a chip is deleted, by a finger or a screen reader, which reaches it as a button of its own. `onDelete` is called with the press event.
- `style`, `className` and the space props go to the root; `data-testid` (as `testID`) and `aria-*` go to the body. `className` and `data-*` but `data-testid` are accepted and ignored.
