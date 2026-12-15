# Pressable

An unstyled pressable surface, with the semantics of a button and none of its looks, written once for
the web and a phone. Client component.

```tsx
import { Pressable } from '@gild-ui/react-hybrid/Pressable'

;<Pressable feedback="highlight" aria-label="Open the card" onClick={open}>
  <Card />
</Pressable>
```

The props, slot (`root`) and owner state of the [web's Pressable](../../../react/src/Pressable/README.md): a
`div` that is a button to the keyboard (a role, a tab stop, Enter and Space) on the web, a native button
with `as="button"`, an anchor with `href`; the platform's `Pressable` on a phone.

## On a phone

- `onClick` is called on a press. The feedback is the platform's pressed state, the web's `:active`:
  `opacity` fades the content to `activeOpacity`, `highlight` tints the surface with its `color`; none
  while disabled.
- **Changed:** with `href`, a press calls `onClick` first, then opens the address in the system
  (`Linking.openURL`) unless `onClick` called `event.preventDefault()`, as Link does and as a browser
  follows a link. `@gild-ui/react-native`'s Pressable opens it before `onClick`, and always. It has
  `role="link"`; `target` and `rel` are ignored.
- `disabled` disables the press, and the platform says so to the screen reader.
- **New:** the keyboard's focus ring (a hardware keyboard's focus) is drawn as on the web, an outline in
  the theme's colour.
- The surface's transition of its pressed look runs when `animated` is configured.
- It has no look of its own and lays its content out as a view does (a column); the web lays it out in a
  row, inline.
- The element is always the platform's `Pressable`: a tag given as `as` is the web's alone. `type` is
  the web's; `onKeyDown` and `onKeyUp` reach the platform's view with a hardware keyboard's keys, and the
  web's keyboard shim (Enter, Space) is the web's alone.
- The `typography` props (`fontSize`, ...) are the web's: a phone's text takes its type from its own
  text. The space, layout and border props resolve to real values.
- `cursor` has no counterpart on a phone. `style` takes entries of the hybrid `StyleSheet`.
