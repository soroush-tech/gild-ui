# ScrollArea

A scrolling area whose scrollbars are drawn over its content, written once for the web and a phone: what
is in it scrolls along `axes` (`'y'`, the default, `'x'` or `'both'`), in a frame that grows in its
container and takes the space and size props (`maxHeight`, ...). Client component.

```tsx
import { ScrollArea } from '@gild-ui/react-hybrid/ScrollArea'

;<ScrollArea maxHeight="320px" aria-label="Messages">
  <MessageList />
</ScrollArea>
```

The props, slots (`root`, `viewport`, `track`, `thumb`) and owner state of the
[web's ScrollArea](../../../react/src/ScrollArea/README.md). The bars show while it scrolls, while the
pointer is over it or the keyboard's focus inside it, or while a thumb is dragged; on the web a thumb
drags and a track pages.

## On a phone

- **Changed:** the bars are drawn as on the web, over the content, and the platform's scroll indicators
  are off; they show while the area scrolls, and fade a second after. `@gild-ui/react-native` showed the
  platform's indicators. They take no touch: the finger scrolls the content, and the thumb does not drag.
  `slotProps.track` and `slotProps.thumb` style them.
- **New on the web:** the thumbs also show while the area scrolls, as they do on a phone.
- `axes="x"` is a horizontal scroll view; `'both'` is a vertical one around a horizontal one, as a phone
  scrolls one way at a time.
- `data-*` and `aria-*` go to the scroll view; `aria-label` or `aria-labelledby` makes it a `region`.
  `viewportRef` gets the platform's scroll view, for code that reads or sets its scroll.
- `tabIndex` reaches the platform's scroll view. `className` is accepted and ignored; `data-testid` is
  `testID`.
- A thumb's place is drawn to half a percent of its track.
