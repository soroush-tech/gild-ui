# Snackbar

A short message along an edge of the screen, as in `@gild-ui/react`. It hides itself after `autoHideDuration` - the clock stops while a finger is on it and starts again for `resumeHideDuration` (half the time, by default) when it leaves - and is a `role="status"`, announced politely. Several at once do not stack: the app queues them. **Client component.**

```tsx
import { Snackbar } from '@gild-ui/react-native/Snackbar'
import { Button } from '@gild-ui/react-native/Button'

;<Snackbar
  isOpen={open}
  onClose={() => setOpen(false)}
  autoHideDuration={4000}
  message="Saved"
  action={
    <Button variant="text" onClick={undo}>
      Undo
    </Button>
  }
/>
```

Same props, slots (`root`, `content`, `message`, `action`) and owner state as the [web's](../../../react/src/Snackbar/README.md), and the web's `useAutoHide`.

## React Native

- **Decision: over the screens, through the `PortalHost`.** It is drawn into the app's [`PortalHost`](../Portal/README.md): a row along the top or the bottom of the host, `theme.space[3]` in from its edges, `start`, `center` or `end` along it (`start` and `end` follow the direction of the row, which a right-to-left app turns round). It lets a touch through around the message.
- **The safe area is the host's.** The package depends on no safe-area library, so the snackbar keeps to the host: render the `PortalHost` inside the safe area of the app (`SafeAreaView`, or the insets of the app's own library), and the snackbar stays clear of the notch and the home indicator.
- A phone has no Escape key and no click away: it asks to close when its time is up (`'timeout'`), and the app closes it from its action. Uncontrolled (`defaultOpen`), it closes itself then.
- It moves with `transition` (default: the phone's `Grow`, on the engine's motion driver).
- A message that is text is drawn in a `Text` in the snackbar's `textColor` and size; any other message is drawn as it is.
- The surface is drawn with the platform's shadow; a pill's radius is a number.
- `container` is a document's: accepted and not used. `className` and `data-*` are accepted and ignored, `data-testid` is `testID`; `aria-*` go to the status.
