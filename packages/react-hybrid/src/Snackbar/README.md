# Snackbar

A transient message along an edge of the window, over the page, written once for the web and a phone. It
hides itself after `autoHideDuration`, the clock stopped while the user is at it. A `role="status"`,
announced politely; it never takes the focus. With `useAutoHide`. Client component.

```tsx
import { Snackbar } from '@gild-ui/react-hybrid/Snackbar'

;<Snackbar
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  message="Saved"
  autoHideDuration={4000}
/>
```

The props, slots (`root`, `content`, `message` and `action`) and owner state of the
[web's Snackbar](../../../react/src/Snackbar/README.md).

## On both platforms

- It is in a row along the top or the bottom of the window, `space[3]` in from its edges, at the start, the
  centre or the end of it (`start` and `end` follow the direction). **Change from `@gild-ui/react`:** the row
  spans the window between those insets, and the message is never wider than it (`maxWidth: 100%`), in place
  of a `calc()` of the window's width.
- It moves with `transition` (default: `Grow`), and is in the tree until the move out is over.
- `aria-live="polite"` is written with `role="status"` on both.

## On the web

- As in `@gild-ui/react`: the pointer or the focus on it stops the clock; it asks to close on Escape
  (`'escapeKeyDown'`, for the overlay opened last) and on a press away (`'clickaway'`, which does not close an
  uncontrolled one).

## On a phone

- A finger on it stops the clock, and lifting it starts it again for `resumeHideDuration`.
- A phone has no Escape key and no press away; the back button is the screen's, not the snackbar's. It asks to
  close when its time is up (`'timeout'`), and the app closes it from its action.
- It is drawn into the app's `PortalHost`; render the host inside the safe area of the app. The surface's
  shadow is the platform's; a pill's radius is a number. A message that is text takes the snackbar's colour
  and type from its scope.
- `container` is a document's: accepted and not used.
