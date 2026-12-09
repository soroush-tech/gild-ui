# Badge

A count or a dot anchored over another element, written once for the web and a phone: `badgeContent`,
`max`, `variant` (`standard`, `dot`), `color`, `isHidden`, `shouldShowZero`, `anchorOrigin` (mirrored right to
left), `overlap` and `badgeLabel`. Client component.

```tsx
import { Badge } from '@gild-ui/react-hybrid/Badge'

;<Badge badgeContent={unread} badgeLabel={`${unread} unread`} color="primary">
  <Icon name="star" />
</Badge>
```

The props, slots (`root`, `badge`, `label`) and owner state of the [web's Badge](../../../react/src/Badge/README.md).

## On both platforms

- The badge is centred on a point of no size at its corner, placed with the logical insets
  (`insetInlineStart`, `insetInlineEnd`) and `top` or `bottom`, which each platform mirrors right to left with
  the direction of the page: `horizontal: 'end'` is the right side, and the left right to left. It needs no
  transform. On the web this point is one more `span` around the badge, which takes no pointer; the web's
  badge looked the same, pulled over its corner by a `translate`.
- The count is one more `span` (a text on a phone) in the badge.

## On a phone

- The root is a row the size of its child (`alignSelf: 'flex-start'`), as the web's `inline-flex` is.
- The badge is hidden from assistive technology (`aria-hidden`). `badgeLabel` is a text a screen reader reads
  after the child, in the `label` slot; a phone has no `aria-describedby`, so the child is not described by it
  (the attribute is given and not read).
- The count is drawn in the contrast colour of `color`, `theme.fontSizes[0]` and the medium weight; the web's
  inherits them from the badge, as a theme's `styleOverrides.badge` does.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
