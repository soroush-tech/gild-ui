# Backdrop

The dimmed layer behind a modal's content, in the theme's `backdrop` background, written once for the web
and a phone. Client component.

```tsx
import { Backdrop } from '@gild-ui/react-hybrid/Backdrop'

;<Backdrop onClick={close} />
```

The props, slot (`root`) and owner state of the [web's Backdrop](../../../react/src/Backdrop/README.md), the
props of a `View`.

## On both platforms

- It is decorative: `aria-hidden`, unless given otherwise. **Change from `@gild-ui/react`:** the web's
  backdrop was not `aria-hidden`.
- It covers what holds it on every side (`top`, `right`, `bottom` and `left` at 0). The background is the
  theme `backdrop` colour unless `bg` says otherwise.

## On the web

- As in `@gild-ui/react`: it covers the window (`position: fixed`), behind the content of a modal
  (`z-index: -1`), and lets a press through to the modal's root (`pointer-events: none`), which handles it.

## On a phone

- A phone has no `fixed`: it covers the view it is in (`position: absolute`). Render it in a view that fills
  the screen, or in a `Modal`; later siblings draw over it, as the content of a modal does.
- `onClick` makes it pressable, and a press calls it: the press is the backdrop's own.
- `className` and `data-*` other than `data-testid` are accepted and ignored.
