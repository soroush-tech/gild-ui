# Collapse

Opens and closes its content by its height (or, horizontal, its width), written once for the web and a
phone. The size it moves to is the content's, as it is laid out, and content that grows while open is
followed. Closed, it keeps `collapsedSize`, and is hidden when that is nothing. A user who asked for less
motion sees it change at once, and the callbacks still fire. Client component.

```tsx
import { Collapse } from '@gild-ui/react-hybrid/Collapse'

;<Collapse isShown={isOpen}>
  <Typography>Content that opens and closes.</Typography>
</Collapse>
```

The props, slots (`root`, `wrapper`, `inner`) and owner state of the
[web's Collapse](../../../react/src/Collapse/README.md). `theme.components.Collapse` styles the slots and
sets the defaults of `orientation`, `collapsedSize`, `timeout`, `easing` and `shouldAppear`.

## On both platforms

- The wrapper reports the size of its content as it is laid out (`onLayout`), and the root's size is a
  number at every moment: the collapsed size closed, the content's open. **Change from `@gild-ui/react`:**
  the web left an open root to the height of its content (`auto`); it now keeps the content's size, which
  it follows as the content changes size, and a change of that size while open moves over the transition's
  time. Until the content is first laid out, an open root has the size of its content with no move.
- Closed at nothing, the root takes no pointer or touch (`pointer-events: none`) and is `aria-hidden`.
  **Change from `@gild-ui/react`:** the web root was `visibility: hidden` alone; it keeps that, and is
  `aria-hidden` too.
- Horizontal, the root lays its content out in a row, so the wrapper keeps the width of its content.
- The callbacks (`onEnter` ... `onExited`) are told of the root: an element of the page on the web, the
  native view on a phone. No callback writes a size on the node any more: the size is the style's.

## On a phone

- The size moves on the motion driver of the styling engine: pass `animated` of
  `@gild-ui/react-hybrid/animated` to `configure`. Without it the change is drawn at once, and the engine
  warns in development that the move is dropped.
- `collapsedSize` is a number of points or a percentage (`'50%'`). A length with another unit is read as its
  number of points (`'40px'` is 40, `'2rem'` is 2): a phone has no units.
- Closed at nothing, the root is hidden from touch and the screen reader: a phone has no `visibility`.
- `className` and `data-*` are accepted and not used (`data-testid` is `testID`); `style` and `slotProps`
  take entries of the hybrid `StyleSheet`.
