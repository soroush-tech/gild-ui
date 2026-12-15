# Pressable

An unstyled pressable surface, drawn by the platform `Pressable`: a button to the screen reader, with the feedback of `feedback` while a finger holds it. **Client component.**

```tsx
import { Pressable } from '@gild-ui/react-native/Pressable'

;<Pressable feedback="highlight" aria-label="Open the card" onClick={open}>
  <Card />
</Pressable>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Pressable/README.md).

## React Native

- `onClick` is called on a press. The feedback is the platform's pressed state, the web's `:active`: `opacity` fades the content to `activeOpacity`, `highlight` tints the surface with its `color`; none while disabled.
- `href` opens the URL in the system (`Linking.openURL`) on a press, and it has `role="link"`; `target` and `rel` are ignored.
- `disabled` disables the press, and the platform says so to the screen reader.
- It has no look of its own and lays its content out as a view does (a column): a phone's view has no native look to strip.
- `as` is not used: the element is always the platform `Pressable`. `type`, `onKeyDown` and `onKeyUp` have no phone form.
- The `typography` props (`fontSize`, ...) are accepted and not used: a phone's text takes its type from its own `Text`. The space, layout and border props resolve to real values.
- The keyboard focus ring and `cursor` have no counterpart on a phone.
