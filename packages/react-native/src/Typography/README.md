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
- A letter spacing of the theme in `em` is 16 points an em.
- `noWrap` and `gutterBottom` (`overflow`, `white-space` and an `em` margin) have no native effect.
- `aria-*`, `data-testid`, `className` and `data-*`: as for [View](../View/README.md).
