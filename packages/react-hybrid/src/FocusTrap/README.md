# FocusTrap

Keeps focus within its children while active, written once for the web and a phone: the keyboard's on the
web, the screen reader's on a phone. Client component.

```tsx
import { FocusTrap } from '@gild-ui/react-hybrid/FocusTrap'

;<FocusTrap isEnabled={isOpen}>
  <Sheet />
</FocusTrap>
```

The props, slot (`root`) and owner state of the [web's FocusTrap](../../../react/src/FocusTrap/README.md):
a view around the children.

## On the web

- As in `@gild-ui/react`: focus moves in on activation, Tab and Shift+Tab cycle at the edges, focus that
  escapes is pulled back, and the element that had it gets it back when the trap ends. The view takes
  `tabIndex={-1}`, so it holds focus itself when nothing inside can.

## On a phone

- A phone's focus is the screen reader's. The view is `aria-modal` while the trap is enabled and
  `shouldTrapFocus` is on, which iOS reads (VoiceOver leaves the views beside it alone), and the screen
  reader moves into it when it comes, if `shouldAutoFocus` is on.
- Android has no form a view can set on itself to keep TalkBack inside: a screen that must keep it inside
  is a `Modal`, which the platform traps. A hardware keyboard is not trapped.
- `shouldEnforceFocus` and `shouldRestoreFocus` have no phone form: accepted and not used.
- `style`, `aria-*` and `data-testid` reach the view; `className` and the other `data-*` are accepted and
  ignored.
