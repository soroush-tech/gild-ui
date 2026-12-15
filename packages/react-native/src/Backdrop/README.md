# Backdrop

The dimmed scrim of `@gild-ui/react`, drawn by the platform `Pressable`, laid over the view it is in. **Client component.**

```tsx
import { Backdrop } from '@gild-ui/react-native/Backdrop'

;<View flex={1}>
  <Screen />
  <Backdrop onClick={() => setOpen(false)} />
</View>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Backdrop/README.md), the props of a `View`.

## React Native

- It covers the view it is in (`position: absolute` on every side): render it in a view that fills the screen, or in a `Modal`, to cover the screen. The web's `position: fixed` and `z-index: -1` have no phone form; later siblings draw over it, as the content of a modal does.
- `onClick` is called on a press. The web's `pointer-events: none` is left out: on a phone the press is the backdrop's own.
- The background is the theme `backdrop` color unless `bg` says otherwise; the style props resolve to real values.
- It is a pressable view: give it `aria-hidden` when the screen has another way to close (the back button), as `Modal` does, so the screen reader does not stop on it.
- `className` and `data-*` other than `data-testid` are accepted and ignored.
