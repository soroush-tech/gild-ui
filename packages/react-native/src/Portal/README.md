# Portal

Renders its children outside the component tree they are written in, over the screens. A phone has no DOM, so the content goes into a `PortalHost` that the app renders once, at its root. **Client component.**

```tsx
import { Portal, PortalHost } from '@gild-ui/react-native/Portal'

// Once, at the root of the app, inside its ThemeProvider:
;<ThemeProvider theme={theme}>
  <PortalHost>
    <App />
  </PortalHost>
</ThemeProvider>

// Anywhere below it:
;<Portal>
  <Toast />
</Portal>
```

Same props as the [web's](../../../react/src/Portal/README.md); `PortalHost` is the phone's own.

## React Native

- **Decision: a host at the app's root.** React Native has no document to render into, and the overlays that come after it (`Tooltip`, `Snackbar`, `Popover`, `Sidebar`) need to draw over the screens. `PortalHost` lays the content of every `Portal` inside it over its children, in an absolutely positioned layer that lets a touch through where no content is (`pointerEvents: 'box-none'`), in the order the portals mounted. It renders the layer only while a portal has content. The layer stacks over every view of the screens: on top of the theme's `zOrder` (iOS stacks the views of a parent by `zIndex`, and an `AppBar`'s is `zOrder.appBar`) and raised to elevation 24, a `Paper`'s highest (Android draws a higher elevation over its siblings whatever their `zIndex`); with no background it casts no shadow. It covers the view the host is in: put the host inside the room under the status bar, so an overlay stays clear of it.
- With no `PortalHost` around it, a `Portal` renders its children in place, so a component that uses one still works.
- The content renders in the host: it takes the context of the host (its `ThemeProvider`), not the context where the `Portal` is written. Put the host inside the `ThemeProvider`; a nested provider's theme does not reach the content of a portal.
- `container` names an element of a document: it is accepted and not used.
- `Modal` does not use it: the platform's own modal sits above the screen already.
