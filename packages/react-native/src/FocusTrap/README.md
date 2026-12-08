# FocusTrap

Keeps the screen reader within its children while active, and the keyboard focus on the web target. **Client component.**

```tsx
import { FocusTrap } from '@gild-ui/react-native/FocusTrap'

;<FocusTrap isEnabled={isOpen}>
  <Sheet />
</FocusTrap>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/FocusTrap/README.md); a view around the children.

## React Native

- **Decision: the screen reader's focus.** A phone's focus is the screen reader's, so the trap says what the platform can keep: the view is `aria-modal` while it is enabled and `shouldTrapFocus` is on, which iOS reads as `accessibilityViewIsModal` (VoiceOver leaves the views beside it alone), and on activation it moves the screen reader into itself (`AccessibilityInfo.sendAccessibilityEvent(view, 'focus')`) when `shouldAutoFocus` is on.
- Android has no form a view can set on itself to keep TalkBack inside: that needs `importantForAccessibility="no-hide-descendants"` on every view beside it, which the trap cannot reach. A screen that must keep TalkBack inside is a `Modal`, which the platform traps.
- `shouldEnforceFocus` and `shouldRestoreFocus` have no phone form (the platform does not say what had the focus): accepted and not used on a phone.
- On the web target (react-native-web) it is the web's trap, on the element: every option works as on the web, and the view takes `tabIndex={-1}`.
- `style`, `aria-*` and `data-testid` reach the view; `className` and the other `data-*` are accepted and ignored.
