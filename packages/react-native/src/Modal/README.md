# Modal

The overlay of `@gild-ui/react`, drawn by the platform `Modal`, with a dimmed backdrop. **Client component.**

```tsx
import { Modal } from '@gild-ui/react-native/Modal'

;<Modal isOpen={open} onClose={(event, reason) => setOpen(false)}>
  <View bg="modal" p={3}>
    ...
  </View>
</Modal>
```

## React Native

- `onClose` is called with `'escapeKey'` on the system back button (Android) and with `'backdropClick'` on a press of the backdrop. The event is a plain `Event`: a phone gives none.
- On the web target (react-native-web) the modal takes the focus when it opens and gives it back to the control that had it when it closes; a phone keeps the platform modal's handling.
- Its only slot is the root, so it takes no `slotProps`: `data-*` (`data-testid` is `testID`) and `aria-*` attributes go on the root, with `style`.
- `hasBackdrop` off draws no scrim, so only the back button closes it.
- Accepted and not used, because the platform does it or has no form of it: `shouldKeepMounted` (a closed modal renders nothing), `shouldUsePortal`, `portalContainer`, `shouldLockScroll`, `disableAriaHidden`, `shouldAutoFocus`, `shouldTrapFocus`, `shouldEnforceFocus`, `shouldRestoreFocus`, `scroll` and `layer`.
- `useModal` and `ModalManager` are the web's: they manage focus and scroll in a document.
