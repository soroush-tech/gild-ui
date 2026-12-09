# Grid

Items on columns, written once for the web and a phone: the columns of `gridTemplateColumns`, or of
`layout` (the theme's columns and gutter per breakpoint, `layout={{ lg: { columns: 16 } }}`), each
item's `span` and the gaps from `theme.space`. Client component.

```tsx
import { Grid } from '@gild-ui/react-hybrid/Grid'
import { View } from '@gild-ui/react-hybrid/View'

;<Grid layout>
  <View span={{ xs: 'full', md: 8 }}>Main</View>
  <View span={{ xs: 'full', md: 4 }}>Aside</View>
</Grid>
```

The props, slot (`root`) and owner state of the [web's Grid](../../../react/src/Grid/README.md): a `div`
with `display: grid` and the grid and flexbox props on the web.

## On a phone

- A phone has no CSS grid. The items are laid out in rows of flex items, computed from the columns and
  the spans: an item goes on the row it fits on, or starts the next, as the web's grid places them; a
  span over the columns takes the whole row; a row that is not full ends with the room that is left.
  Each cell is the width of its columns and of the gutters inside it.
- The columns are the count of `repeat(n, ...)` or the number of tracks of `gridTemplateColumns`;
  without it, `layout`'s; without either, one. The gutter is `columnGap` (or `gap`), else the layout's;
  the rows are `rowGap` (or `gap`) apart. A responsive value is read at the breakpoint the window is in,
  and the grid lays out again when the window changes size.
- `layout` also draws the frame (margin, max width), and the style props of a View apply. `alignItems`
  aligns the items of each row.
- What has no phone form is accepted and not used, with no warning: `gridTemplateRows`,
  `gridTemplateAreas`, `gridAutoFlow`, `gridAutoRows`, `gridAutoColumns`, an item's `gridColumn`,
  `justifyContent`, `justifyItems`, `alignContent`, and a `repeat(auto-fill, ...)` count.
- An item's `span` is read from the item itself, so an item is a direct child of the grid. Text among
  the items is drawn in a text of its own, in a cell.
