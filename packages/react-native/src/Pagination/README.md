# Pagination

Page-number navigation, as in `@gild-ui/react`: the pages, the ellipses, and the first, previous, next and last controls, drawn by `PaginationItem`s, with the same range and the same names for the screen reader. Pages are **1-based**. **Client component.**

```tsx
import { useState } from 'react'
import { Pagination } from '@gild-ui/react-native/Pagination'

const [page, setPage] = useState(1)
;<Pagination count={10} page={page} onChange={setPage} shouldShowFirstButton shouldShowLastButton />
```

This is its own implementation of the same props; the range is the web's (`usePagination`, exported here too).

## React Native

- The root is a view that is a `navigation` landmark to the screen reader, named by `aria-label` (`'pagination navigation'` by default); the list is a row that wraps, a quarter of `theme.space[2]` between its items (`theme.space[0.5]`).
- Each item is a platform `Pressable` with the role of a button and its `getItemAriaLabel` name. `onClick` of an item, and `onChange` with the target page, are called on a press; `disabled` disables every item and fades it.
- The current page is `aria-selected` (a phone's screen reader has no `aria-current`), filled with its `color`.
- An item's side is the web's in points: `28`, `32` and `40` for `sm`, `md` and `lg` (the web's `rem` at the default size of text); a size a theme adds takes the `md` side, as on the web. `shape` and `variant` (and their theme defaults, `paginationShape`, `paginationVariant`) draw the same corners and borders.
- The glyphs of the controls are 20 points, in `text.primary`, and turn around right to left (`dir()`, with `configure({ plugins: [rtl()] })` under `Direction dir="rtl"`).
- The ellipses are texts no one presses, their views hidden from the screen reader.
- The pressed look is the web's hover: a tint of the color, or its `dark` shade on the current page. The focus ring and the transitions have no phone form; `as` of `PaginationItem` is accepted and ignored, as a phone has one kind of pressable.
