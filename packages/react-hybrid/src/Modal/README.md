# Modal

An accessible overlay, written once for the web and a phone: its content over the page, dimmed by a
backdrop, the focus kept in it, closed on Escape (a phone's back button) and on a press of the backdrop.
Client component.

```tsx
import { Modal } from '@gild-ui/react-hybrid/Modal'

;<Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
  <Paper role="dialog" aria-modal="true" aria-label="Settings" p={4}>
    ...
  </Paper>
</Modal>
```

The props, slot (`root`) and owner state of the [web's Modal](../../../react/src/Modal/README.md), with
`useModal` and `ModalManager`.

## On both platforms

- `onClose` is told `'escapeKey'` and `'backdropClick'`. Its only slot is the root: `data-*` and `aria-*` go
  there, with `style` and the looks of `theme.components.Modal`.
- The press that closes it is the backdrop's own. **Change from `@gild-ui/react`:** with `hasBackdrop` off a
  see-through backdrop is still rendered (`opacity: 0`), so a press outside the content still closes it; the
  web pressed the root itself.

## On the web

- As in `@gild-ui/react`: portaled into `portalContainer` (the body), fixed over the window on its `layer`,
  the page's scroll locked and the page hidden from the screen reader by the page's `ModalManager`, focus
  trapped, `scroll` read, `shouldKeepMounted` and `shouldUsePortal` honoured.
- **Change from `@gild-ui/react`:** Escape is listened for on the document, for the overlay opened last (a
  tooltip open over the modal closes first), not on the modal's root.

## On a phone

- **Decision: the platform's own modal.** It is a window of its own over the screens: the screen reader stays
  inside it (TalkBack too), the back button closes it (`'escapeKey'`), and so does VoiceOver's escape gesture.
  A `PortalHost` inside it draws what the modal portals (a tooltip, a menu) over it.
- Accepted and not used, because the platform does it or has no form of it: `layer` (the platform's modal is
  above everything; something portaled outside it cannot be drawn over it), `shouldKeepMounted` (a closed
  platform modal renders nothing), `shouldUsePortal`, `portalContainer`, `shouldLockScroll`,
  `disableAriaHidden` and `scroll` (the content scrolls itself: put a `ScrollView` in it). The focus flags
  are the screen reader's, as for [FocusTrap](../FocusTrap/README.md).
- `useModal` gives the root the screen reader's escape and no ref (`rootRef` is `null`), and `isTopModal`
  is always true: the platform stacks its modals. `ModalManager` is the web's: it manages a document.
