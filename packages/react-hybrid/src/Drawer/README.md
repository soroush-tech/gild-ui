# Drawer

A panel that slides in from an edge of the window, written once for the web and a phone, with
`DrawerToggle`, the button that shows, hides or toggles it. Client component.

```tsx
import { Drawer, DrawerToggle } from '@gild-ui/react-hybrid/Drawer'

;<>
  <DrawerToggle drawer="nav">Menu</DrawerToggle>
  <Drawer id="nav">...</Drawer>
</>
```

The props, slot (`root`) and owner state of the [web's Drawer](../../../react/src/Drawer/README.md);
`DrawerToggle` takes every prop of [Button](../Button/README.md).

## On both platforms

- `isOpen` shows and hides it and tells `onClose` nothing; it closes by itself on Escape (a phone's back
  button, `'escapeKey'`), and on a press outside or its toggle (`'dismiss'`). The focus moves in and is kept,
  as for [FocusTrap](../FocusTrap/README.md).
- What does not fit scrolls inside the surface.

## On the web

- **Decision: the HTML Popover API, kept.** The panel is a `popover="auto"`, which the browser shows in its top
  layer and dismisses, and `DrawerToggle` a `popovertarget` button: they work on a prerendered page with
  scripts off. With scripts, the page's scroll is locked while it is shown. Where the browser has no Popover
  API (Safari before 17, Firefox before 125) the panel stays closed.

## On a phone

- It is drawn into the app's `PortalHost`, over the screens, at its edge, and slides in and out (`Slide`); a
  `DrawerToggle` finds it by its `id`. Behind it while shown, a backdrop (see-through with `hasBackdrop` off)
  whose press closes it.
- **Change from `@gild-ui/react-native`:** the back button closes it (`'escapeKey'`).
- `shouldLockScroll` and `shouldRestoreFocus` are a document's: accepted and not used.
