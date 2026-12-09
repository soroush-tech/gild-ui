# Badge

A count or a dot anchored over another element, as in `@gild-ui/react`: `badgeContent`, `max`, `variant` (`standard`, `dot`), `color`, `isHidden`, `shouldShowZero`, `anchorOrigin` (mirrored right to left), `overlap`, `badgeLabel`, and the slots `root`, `badge` and `label`. **Client component** (the platform has no server).

```tsx
import { Badge } from '@gild-ui/react-native/Badge'
import { Button } from '@gild-ui/react-native/Button'

;<Badge badgeContent={unread} badgeLabel={`${unread} unread`} color="primary">
  <Button>Inbox</Button>
</Badge>
```

Same props, slots and owner state as the [web's](../../../react/src/Badge/README.md). This is its own implementation of the same props, for its placement.

## React Native

- The root is a row the size of its child (`alignSelf: 'flex-start'`), as the web's `inline-flex` is.
- The badge is centred on its corner by a point of no size placed with the platform's `start` and `end` (and `top` or `bottom`), which `Direction` mirrors right to left: `horizontal: 'end'` is the right side, and the left right to left, with or without the `rtl()` plugin. It needs no transform.
- The badge is hidden from assistive technology (`aria-hidden`). `badgeLabel` is a platform `Text` the screen reader reads after the child, in the `label` slot; a phone has no `aria-describedby`, so the child is not described by it.
- The count is a platform `Text` in the badge, with the contrast color of `color`, `theme.fontSizes[0]` and the medium weight.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
