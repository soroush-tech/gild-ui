# Breadcrumbs

The trail of links from a site's root to the current page, written once for the web and a phone: a
navigation landmark named by `aria-label`, its crumbs an ordered list with a separator between two. Past
`maxItems` the trail collapses to its first and last crumbs and a button, named by `expandLabel`, that shows
them all. Client component.

```tsx
import { Breadcrumbs } from '@gild-ui/react-hybrid/Breadcrumbs'
import { Link } from '@gild-ui/react-hybrid/Link'
import { Typography } from '@gild-ui/react-hybrid/Typography'

;<Breadcrumbs aria-label="Breadcrumb">
  <Link href="/">Home</Link>
  <Link href="/docs">Docs</Link>
  <Typography aria-current="page">Breadcrumbs</Typography>
</Breadcrumbs>
```

The props, slots (`root`, `list`, `item`, `separator`, `collapsed`, `collapsedIcon`) and owner state of the
[web's Breadcrumbs](../../../react/src/Breadcrumbs/README.md): a `Typography` rendered as a `nav`.

## On a phone

- The root is `Typography` drawn as a view with `role="navigation"` (from its `nav`); `as` gives another tag,
  as on the web. The list and its items are views in a row that wraps, with the roles of a list and its items.
- The trail's `color` and `typography` reach the texts inside that have none of their own (a separator of
  text, a text of yours) from the trail's scope, as the web's inherit them: its colour, size, weight and
  letter spacing (a variant's case is the web's alone). A crumb that is a `Link` or a `Typography` keeps its
  own. `@gild-ui/react-native` gave them to the separator and the button's icon only.
- The button is the platform's pressable, a button named by `expandLabel`, tinted with the theme's colour
  while a finger holds it (the web's hover). Pressed, the trail opens; a phone has no keyboard focus to move,
  so none is moved (the web moves it to the trail's first link).
- An icon separator is not mirrored right to left on a phone: give one that points the way the trail reads
  under `Direction`. The web mirrors it.
- `slots.collapsedIcon` replaces the `more_horiz` icon of the button, which is drawn in the trail's colour.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
