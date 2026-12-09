# Button

A pressable with the looks of the theme, as in `@gild-ui/react`: `variant`, `color`, `size`, `shape`, `fullWidth`, `loading`, icons and the slots `root`, `label`, `icon` and `loader`. **Client component.**

```tsx
import { Button } from '@gild-ui/react-native/Button'

;<Button variant="outlined" onClick={() => save()}>
  Save
</Button>
```

This is its own implementation of the same props: a `Pressable`, a `Text` for the label and an `ActivityIndicator` for `loading`.

## React Native

- `onClick` is called on a press. The pressed look is the web's `:active`: the dark color (contained) or a tint (outlined and text).
- `href` opens the URL in the system (`Linking.openURL`) on a press, and the button has `role="link"`; `target` and `rel` are ignored.
- `disabled` and `loading` disable it and fade it; `loading` says `aria-busy`.
- `form` and the other attributes of a `button` element have no native form; `type` only says whether it submits its `Form` (below).
- Hover and the keyboard focus ring have no counterpart on a phone.
- Inside a [`ButtonGroup`](../ButtonGroup/README.md) it takes the group's props and draws its place in it: the outer corners rounded, the inner ones square, one seam between two buttons.
- Inside a [`Form`](../Form/README.md) a press submits it, unless `type` is `'button'` or `'reset'` or it has an `href`.
- The label owns the text color, size and the `typography` props (`fontWeight`, `letterSpacing`, ...).
