# Breadcrumbs

The trail of screens from an app's root to the current one, as in `@gild-ui/react`: a navigation landmark named by `aria-label`, its crumbs in a row that wraps, with a separator between two; past `maxItems` the trail collapses to its first and last crumbs and a button that shows them all. **Client component** (the platform has no server).

```tsx
import { Breadcrumbs } from '@gild-ui/react-native/Breadcrumbs'
import { Link } from '@gild-ui/react-native/Link'
import { Typography } from '@gild-ui/react-native/Typography'

;<Breadcrumbs aria-label="Breadcrumb" expandLabel="Show path" maxItems={4}>
  <Link onClick={goHome} color="secondary">
    Home
  </Link>
  <Link onClick={goCatalog} color="secondary">
    Catalog
  </Link>
  <Typography color="primary">Lamps</Typography>
</Breadcrumbs>
```

Same props, slots (`root`, `list`, `item`, `separator`, `collapsed`, `collapsedIcon`) and owner state as the [web's](../../../react/src/Breadcrumbs/README.md). This is its own implementation of the same props, for the views of a phone.

## React Native

- The root is `Typography` drawn as a platform `View` with `role="navigation"`; `as` is accepted and ignored, as every tag of the web is a view here. The list and its items are views in a row that wraps.
- A phone's text takes no color or type from a view around it: `color` and `typography` reach the separator (a text separator is a `Typography` of them) and the button's icon, not the crumbs. Give each crumb its own color.
- The button is a platform `Pressable` (`role="button"`, named by `expandLabel`), tinted with the theme's color while a finger holds it. Pressed, the trail opens; a phone has no keyboard focus to move, so none is moved.
- A separator of text or a number is drawn as a text; any other is drawn as it is. An icon separator is not mirrored right to left: a phone has no rule for the drawing inside a view, so give one that points the way the trail reads under `Direction`.
- `slots.collapsedIcon` replaces the `more_horiz` icon of the button.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
