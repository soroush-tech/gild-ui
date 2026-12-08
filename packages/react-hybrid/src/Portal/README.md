# Portal

Renders its children outside the component tree they are written in, over the page, written once for the
web and a phone. Client component.

```tsx
import { Portal, PortalHost } from '@gild-ui/react-hybrid/Portal'

// Once, at the root of the app, inside its ThemeProvider (on the web it only renders its children):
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

The props of the [web's Portal](../../../react/src/Portal/README.md). `PortalHost` is added: the phone's
place for the portals, and nothing on the web, so one app tree runs on both.

## On the web

- Into `container` (an element, or a function that returns one), or the document's body, inside the theme
  of where it is written, in the same commit as the component that renders it.
- Nothing on a server: the content comes when the page hydrates.

## On a phone

- A phone has no document: the content goes into the nearest `PortalHost`, laid over the screens in a layer
  that lets a touch through where no content is, in the order the portals mounted. The layer is drawn only
  while a portal has content.
- With no `PortalHost` around it, a `Portal` renders its children in place, so a component that uses one
  still works.
- The content renders in the host, one commit after the `Portal`: it takes the context of the host (its
  `ThemeProvider`, its `Direction`), not the context where the `Portal` is written. Put the host inside the
  `ThemeProvider`; a nested provider's theme does not reach the content of a portal.
- `container` names an element of a document: it is accepted and not used.
