# styled

Gild UI's `styled`, for a component of your own that runs on the web and on a phone: a component of this
package (or a component of yours), its options, then its styles.

```tsx
import { styled } from '@gild-ui/react-hybrid/styled'
import { View } from '@gild-ui/react-hybrid/View'

const Card = styled(View, { name: 'Card' })(({ theme }) => ({
  padding: theme.space[2],
  web: { boxShadow: theme.shadows[1] },
  native: { elevation: 2 },
}))
```

- Style a component, never a tag: a phone has no tags, and the build for a phone refuses one.
- A style takes at its top level what both platforms draw, and in `web` or `native` what one alone
  draws; anything else is a type error.
- A style function gets the theme with its lengths as numbers (`StyleTheme`). Compute on a token with
  the engine's `multiply`, `add`, `subtract`, `divide` and `negate`, never with `*` or a string.
- `name` (and `slot`) give the component the looks of `theme.components[name]`, after its own styles;
  `systemProps` are read last, so an instance's style props win.
- Styling a component of this package (`styled(View)`) makes one element on both platforms.
