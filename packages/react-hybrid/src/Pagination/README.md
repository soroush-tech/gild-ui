# Pagination

Page-number navigation, written once for the web and a phone: the pages, the ellipses, and the first,
previous, next and last controls, drawn by `PaginationItem`s, with the same range and the same names for
the screen reader. Pages are **1-based**. Client component.

```tsx
import { useState } from 'react'
import { Pagination } from '@gild-ui/react-hybrid/Pagination'

const [page, setPage] = useState(1)
;<Pagination count={10} page={page} onChange={setPage} shouldShowFirstButton shouldShowLastButton />
```

The props, slots (`root`, `list` of Pagination; `root`, `ellipsis` of PaginationItem) and owner states of the
[web's Pagination](../../../react/src/Pagination/README.md). `usePagination`, the headless model, is exported
here too.

## On both platforms

- The page of an item is a text of its own, in the item's colour and the font size of its density; the web's
  button text inherited them. A theme's `styleOverrides.root` `color` no longer reaches the page's text.
- **Changed:** the glyph of a control is the theme's icon size of the item's density (`theme.icon.sm`, `md`,
  `lg`: 16, 20 and 24 pixels; a density a theme adds takes `md`), in `text.primary`, in a box of its own that
  turns it around right to left (`dir()`, with `configure({ plugins: [rtl()] })` under `Direction dir="rtl"`).
  The web's glyph was `1.25em` of the item's font size (15 and 17.5 pixels); `@gild-ui/react-native`'s was 20
  points at every density.
- The tint under the pointer is the tint while pressed too (`:active` on the web, the pressed state on a phone);
  a disabled item has neither.
- With `as` (a router's link) the item is that element, and a link to the screen reader (`role="link"`). On
  the web a component that is no `button` or `a` is also given a tab stop and the Enter and Space keys.

## On a phone

- The root is a view that is a `navigation` landmark to the screen reader, named by `aria-label`
  (`'pagination navigation'` by default); the list is a `list` that lays its items out in a row that wraps,
  `theme.space[0.5]` apart, and each item is in a `listitem`, the ellipses' hidden from the screen reader.
- Each item is the platform's `Pressable`, a button to the screen reader with its `getItemAriaLabel` name.
  `onClick` of an item, and `onChange` with the target page, are called on a press; `disabled` disables every
  item and fades it.
- The current page is `aria-selected` (a phone's screen reader has no `aria-current`), filled with its `color`.
- An item's side is the web's in points: `28`, `32` and `40` for `sm`, `md` and `lg` (the web's `rem` at the
  default size of text); a size a theme adds takes the `md` side, as on the web. `shape` and `variant` (and
  their theme defaults, `paginationShape`, `paginationVariant`) draw the same corners and borders.
- An ellipsis is a text no one presses, centred along its line by its height.
- **New:** the keyboard's focus ring (a hardware keyboard's focus) is drawn as on the web; the tint follows a
  pointer over the item (a tablet's); the transitions of the colours run when `animated` is configured.
- **Changed:** `as` of `PaginationItem` with a component renders that component (a router's link that works on
  a phone); a tag given as `as` is the web's alone. `@gild-ui/react-native` ignored `as`.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored. `style` takes entries of
  the hybrid `StyleSheet`.
