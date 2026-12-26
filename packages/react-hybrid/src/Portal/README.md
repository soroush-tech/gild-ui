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

## A named PortalHost

`<PortalHost name={id}>` is a place, where it stands, for the content a component of this package portals to
that name (a `Sidebar` renders the content of its selected item into its panel this way): its children first,
then that content. On the web it is a box that takes no room of its own (`display: contents`), so the content
is laid out by the element around it; on a phone the content is in place, in the flow of the views around it.
A name is unique in the app (take it from `useId`). The `Portal` of the props of the web renders into the
host at the root of the app, never into a named one.

## On the web

- Into `container` (an element, or a function that returns one), or the document's body, inside the theme
  of where it is written, in the same commit as the component that renders it.
- Nothing on a server: the content comes when the page hydrates.

## On a phone

- A phone has no document: the content goes into the nearest `PortalHost`, laid over the screens in a layer
  that lets a touch through where no content is, in the order the portals mounted. The layer is drawn only
  while a portal has content. It stacks over every view of the screens: on the top of the theme's
  `zOrder` (iOS stacks the views of a parent by `zIndex`, an app bar's being `zOrder.appBar`) and raised to
  elevation 24 (Android draws a higher elevation over its siblings); with no background it casts no
  shadow.
- With no `PortalHost` around it, a `Portal` renders its children in place, so a component that uses one
  still works.
- The content renders in the host, one commit after the `Portal`: it takes the context of the host (its
  `ThemeProvider`, its `Direction`), not the context where the `Portal` is written. Put the host inside the
  `ThemeProvider`; a nested provider's theme does not reach the content of a portal.
- `container` names an element of a document: it is accepted and not used.
