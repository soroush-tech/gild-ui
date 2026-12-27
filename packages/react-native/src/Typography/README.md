# Typography

Text with the variants of the theme, drawn by the platform `Text`, as in `@gild-ui/react`.

```tsx
import { Typography } from '@gild-ui/react-native/Typography'

;<Typography variant="h1" color="primary">
  Title
</Typography>
```

## React Native

- `as` takes any tag; every tag is a `Text`, and a heading tag (`h1`-`h6`, the default element of the heading variants) sets `role="heading"`.
- A text with no `color` takes `theme.text.initial`, the color the web gives the page, because a phone's text inherits nothing from a view; inside another `Typography` it follows that one.
- Size, weight, color and alignment are real values from the theme.
- A letter spacing of the theme in `em` is a share of the text's own size, as on the web.
- `gutterBottom` leaves half the text's size below it (`0.5em`), as on the web: of the text above it for a variant with no size, else 16 points.
- `noWrap` (`overflow` and `white-space`) has no native effect.
- `aria-*`, `data-testid`, `className` and `data-*`: as for [View](../View/README.md).
