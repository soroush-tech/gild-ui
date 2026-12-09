# Popover

Floating content next to an anchor, over the page, written once for the web and a phone. Built on
[`Modal`](../Modal/README.md): its layer, its optional backdrop, its focus and its close on Escape (the back
button) and on a press outside, then the placement by `anchorOrigin`, `transformOrigin` and
`marginThreshold`, flipped for want of room. Client component.

```tsx
import { Popover } from '@gild-ui/react-hybrid/Popover'

;<Popover open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)}>
  <Typography>Details</Typography>
</Popover>
```

The props, slots (`root`, the surface, and `positioner`) and owner state of the
[web's Popover](../../../react/src/Popover/README.md).

## On both platforms

- The surface is hidden until it is placed, and placed again on every render while open and on
  `action.current.updatePosition()`.
- Right to left, `left` and `right` of the origins are the start and end sides: the placement is the mirror.

## On the web

- As in `@gild-ui/react`: the anchor's `getBoundingClientRect`, placed again on a resize and on a scroll; the
  surface keeps `calc(100vw - 32px)` by `calc(100vh - 32px)` at most and scrolls what does not fit.

## On a phone

- **Decision: built on `Modal` on both platforms**, so on a phone it is the platform's modal, as the web's
  default (`shouldTrapFocus`) is modal. **Change from `@gild-ui/react-native`:** it was a layer of the
  `PortalHost` with no trap; now the screen reader stays inside it, and the back button closes it.
- `anchorEl` is the anchor's native view (its ref, or a function that returns it), which the web's types
  name an `HTMLElement`: cast it. `anchorPosition` is a point of the window (`pageX`, `pageY`). The anchor and
  the layer are measured in the window (`measureInWindow`), the surface by its layout.
- **Change from `@gild-ui/react-native`:** right to left (`I18nManager.isRTL`) the placement is mirrored.
- What the web's `Modal` does to a document is accepted and not used: `container`, `disableScrollLock`,
  `disableAriaHidden`, `layer` and `shouldKeepMounted` (see [Modal](../Modal/README.md)).
- The surface clips what does not fit, kept inside the window; content that may be taller goes in a
  `ScrollView`.
