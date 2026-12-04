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
- `type`, `form` and the other attributes of a `button` element have no native form.
- Hover and the keyboard focus ring have no counterpart on a phone.
- The label owns the text color, size and the `typography` props (`fontWeight`, `letterSpacing`, ...).
