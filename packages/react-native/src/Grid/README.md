# Grid

Items on columns, as in `@gild-ui/react`: the columns of `gridTemplateColumns`, or of `layout` (the theme's columns and gutter per breakpoint, `layout={{ lg: { columns: 16 } }}`), each item's `span` (`<View span={6}>`, `span="full"`), and the gaps from `theme.space`. **Client component.**

```tsx
import { Grid } from '@gild-ui/react-native/Grid'
import { View } from '@gild-ui/react-native/View'

;<Grid layout>
  <View span={{ xs: 'full', md: 8 }}>Main</View>
  <View span={{ xs: 'full', md: 4 }}>Aside</View>
</Grid>
```

This is its own implementation of the same props.

## React Native

- React Native has no CSS grid. The items are laid out in rows of flex items, computed from the columns and the spans: an item goes on the row it fits on, or starts the next, as the web's grid places them; a span over the columns takes the whole row; a row that is not full ends with the room that is left. Each cell grows by its span from a basis of the gutters it covers, so it is the width of its columns and of the gutters inside it, as on the web.
- The columns are the count of `repeat(n, ...)` or the number of tracks of `gridTemplateColumns`; without it, `layout`'s; without either, one. The gutter is `columnGap` (or `gap`), else the layout's; the rows are `rowGap` (or `gap`) apart. A responsive value (a list by position, an object by breakpoint) is read at the breakpoint the window is in, and the grid lays out again when the window changes size.
- `layout` also draws the frame (margin, max width), and the style props of a `View` apply, as on the web. `alignItems` aligns the items of each row.
- What has no phone form is accepted and not used: `gridTemplateRows`, `gridTemplateAreas`, `gridAutoFlow`, `gridAutoRows`, `gridAutoColumns`, an item's `gridColumn`, `justifyContent`, `justifyItems` and `alignContent`, and a `repeat(auto-fill, ...)` count.
- An item's `span` is read from the item itself, so an item is a direct child of the grid.
