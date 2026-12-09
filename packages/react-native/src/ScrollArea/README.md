# ScrollArea

A scrolling area, as in `@gild-ui/react`: what is in it scrolls along `axes` (`'y'`, the default, `'x'` or `'both'`), in a frame that grows in its container and takes the space and size props (`maxHeight`, ...). **Client component.**

```tsx
import { ScrollArea } from '@gild-ui/react-native/ScrollArea'

;<ScrollArea maxHeight={320} aria-label="Messages">
  <MessageList />
</ScrollArea>
```

This is its own implementation of the same props: the platform's `ScrollView`.

## React Native

- Its scrollbar is the platform's own: thin, drawn over the content while it scrolls and gone after, as the web's overlay is. The tracks and thumbs the web draws (its own drag and paging) are left to the web: `slotProps.track` and `slotProps.thumb` are accepted and not used.
- `axes="x"` is a horizontal scroll view; `'both'` is a vertical one around a horizontal one (`nestedScrollEnabled`), as a phone scrolls one way at a time.
- `data-*` and `aria-*` go to the scroll view; `aria-label` or `aria-labelledby` makes it a `region`. `viewportRef` gets the scroll view, for code that reads or sets its scroll.
- `tabIndex` is accepted and not used: a phone has no tab order. `className` is accepted and ignored; `data-testid` is `testID`.
