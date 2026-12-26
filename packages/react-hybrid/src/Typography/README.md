# Typography

Text in the variants of the theme, written once for the web and a phone. Client component.

```tsx
import { Typography } from '@gild-ui/react-hybrid/Typography'

;<Typography variant="h1" color="primary">
  Title
</Typography>
```

The props, slots (`root`) and owner state of the [web's Typography](../../../react/src/Typography/README.md): the
tag of the variant on the web (or `as`), the platform's text on a phone.

## On a phone

- Every tag is a text, and a heading tag (`h1`-`h6`, the element of the heading variants) sets
  `role="heading"`.
- A text with no `color` takes `theme.text.initial`, the colour the web gives the page, as a phone's text
  inherits nothing from a view; inside another text it follows that one.
- Size, weight, letter spacing, case and alignment are real values from the theme. A letter spacing in `em`
  is a share of the text's own size, as on the web; a case a phone lacks (`full-width`) and `align="inherit"` are the web's alone.
- `noWrap` keeps one line ending in an ellipsis (`numberOfLines={1}`).
- `gutterBottom` leaves half the text's size below it (`0.5em`), as on the web: of the text above it for a
  variant with no size, else 16 points.
- `aria-*`, `data-testid`, `className` and `data-*`: as for [View](../View/README.md).
