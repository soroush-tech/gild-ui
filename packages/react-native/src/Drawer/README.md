# Drawer

A panel that slides in from an edge of the screen, as in `@gild-ui/react`: a `DrawerToggle` opens and closes it, a press outside closes it, and it can be controlled with `isOpen` / `onClose`. **Client component.**

```tsx
import { Drawer, DrawerToggle } from '@gild-ui/react-native/Drawer'

;<>
  <DrawerToggle drawer="nav">Menu</DrawerToggle>
  <Drawer id="nav" anchor="left">
    <Navigation />
  </Drawer>
</>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Drawer/README.md).

## React Native

- **Decision: over the screens, through the `PortalHost`, with `Slide`.** A phone has no `popover` element: the drawer is drawn into the app's [`PortalHost`](../Portal/README.md), at its edge, the whole height (left, right) or width (top, bottom) of the host, and slides in and out with [`Slide`](../Slide/README.md), on the engine's motion driver (`configure({ animated })`; without it, it moves at once), for `transitionDuration`.
- A `DrawerToggle` finds its drawer by `id` (the web's `popovertarget`): `action` toggles, shows or hides it. It is a `Button` with every prop of one, and its own `onClick` is called first.
- A press outside the open panel closes it (`onClose(event, 'dismiss')`), on the backdrop (dimmed, or clear without `hasBackdrop`); so does a toggle. `isOpen` opens and closes it without telling `onClose`. A phone has no Escape key; the back button of Android is not handled yet.
- The content is in a Paper at `elevation` and a [`FocusTrap`](../FocusTrap/README.md): `shouldAutoFocus` moves the screen reader in, `shouldTrapFocus` says the rest of the screen is behind it. `shouldLockScroll` and `shouldRestoreFocus` are a document's, accepted and not used.
- `id` is the panel's `id`; `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
