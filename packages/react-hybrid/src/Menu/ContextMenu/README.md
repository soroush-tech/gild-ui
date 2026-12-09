# ContextMenu

A `MenuList` opened where it was asked for, written once for the web and a phone: at the pointer by a
right click over its target on the web, where a long press of it was on a phone. It is placed and closes
as [`Menu`](../Menu/README.md) does, and gives the focus back to where it was. Client component.

```tsx
import { ContextMenu } from '@gild-ui/react-hybrid/Menu'
import { Pressable } from '@gild-ui/react-hybrid/Pressable'

;<ContextMenu
  target={<Pressable p={4}>Canvas</Pressable>}
  items={[{ value: 'delete', label: 'Delete' }]}
  onSelect={run}
/>
```

The props, slots (`root`, `paper`, `list`) and owner state of the
[web's ContextMenu](../../../../react/src/Menu/ContextMenu/README.md).

## On the web

- As in `@gild-ui/react`: a right click opens it at the pointer, the context-menu key or Shift+F10 at the
  focused element's start corner, after the target's own handlers; the browser's own menu is held back
  only when this one opens. Controlled with `isOpen` and `anchorPosition`, a right click is the app's.

## On a phone

- **Decision: a long press opens it, at the finger** (`pageX`, `pageY`, a point of the window), after the
  target's own `onLongPress`. The target must take a long press: a pressable (`Pressable`, or a component
  given `onClick`). Controlled with `isOpen` and `anchorPosition`, a long press is the app's.
- It is drawn over the screens as `Menu`'s list is: a press beside it closes it (`'blur'`), and so does the
  back button (`'escapeKey'`). **Change from `@gild-ui/react-native`:** the back button closes it, the
  placement is mirrored right to left, and a long list scrolls.
- `onKeyDown` is accepted and not used; no focus is moved or given back.
- `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
