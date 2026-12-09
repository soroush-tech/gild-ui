# Popover

Places its content next to an anchor, over the screens, as in `@gild-ui/react`: the point of the anchor (`anchorOrigin`) meets the point of the surface (`transformOrigin`), flipped to the other side of the anchor when the first has no room, and kept `marginThreshold` from the edges. **Client component.**

```tsx
import { useRef, useState } from 'react'
import type { View as NativeView } from 'react-native'
import { Popover } from '@gild-ui/react-native/Popover'
import { Button } from '@gild-ui/react-native/Button'
import { View } from '@gild-ui/react-native/View'
import { Typography } from '@gild-ui/react-native/Typography'

function Example() {
  const anchor = useRef<NativeView>(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <View ref={anchor}>
        <Button onClick={() => setOpen(true)}>Open</Button>
      </View>
      <Popover
        open={open}
        anchorEl={() => anchor.current as unknown as HTMLElement}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        onClose={() => setOpen(false)}
      >
        <Typography>Popover content</Typography>
      </Popover>
    </>
  )
}
```

Same props, slots (`root`, `positioner`) and owner state as the [web's](../../../react/src/Popover/README.md); the placement is the web's own function (`@gild-ui/shared`).

## React Native

- **Decision: drawn into the `PortalHost`, placed by measuring.** A phone has no document: the popover is drawn into the app's [`PortalHost`](../Portal/README.md), as a layer over the screens. The anchor is measured where it sits in the window (`measureInWindow`), and so is the layer, so the surface is placed in the layer's coordinates. It is hidden until the surface has been laid out and placed, and placed again when the layer is laid out again (the window turns) and on `action.current.updatePosition()`.
- `anchorEl` is the native view of the anchor (its ref, or a function that returns it), which the web's types name an `HTMLElement`: cast it. `anchorPosition` is a point of the window.
- A press outside the surface closes it (`onClose(event, 'backdropClick')`), on a transparent layer, dimmed with `hasBackdrop`. A phone has no Escape key; the back button of Android is not handled yet.
- What a document does for the web's `Modal` is accepted and not used: `container`, `disableScrollLock`, `disableAriaHidden` and the focus flags (`shouldAutoFocus`, `shouldTrapFocus`, `shouldEnforceFocus`, `shouldRestoreFocus`).
- `shouldKeepMounted` keeps the content in the tree while closed, hidden.
- Right to left, the horizontal origins are read from the left on a phone: the placement is not mirrored yet.
- The surface is the platform's Paper, kept inside the layer by its size; a phone has no `calc()` or `vw`, so content that may be taller goes in a `ScrollView` of the app's.
- `className` and `data-*` are accepted and ignored, `data-testid` is `testID`; `role` and `aria-*` go to the surface.
