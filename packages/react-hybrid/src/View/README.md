# View

The layout primitive of `@gild-ui/react`, written once for the web and a phone. Client component.

```tsx
import { View } from '@gild-ui/react-hybrid/View'

;<View bg="paper" p={2} borderRadius="md" aria-label="Card" />
```

The props, slots (`root`) and owner state of the [web's View](../../../react/src/View/README.md): a `div` on
the web (or the tag `as` names), the platform's view on a phone.

## On a phone

- Style props resolve against the theme to real values (`p={2}` is `padding: 16`).
- `aria-*` and `role` reach the platform's view; `data-testid` is `testID`. `className` and the other
  `data-*` are accepted and ignored.
- `as` takes a tag for what it means: a heading (`h1`-`h6`) is a text with `role="heading"`, `p`, `span` and
  the other text tags a text, `button` a pressable, `img` an image, `input` and `textarea` a text input, and
  any other tag a view. A component given as `as` is rendered as it is.
- Text and numbers among the children are drawn in a text of their own, in the theme's text colour.
- `onClick` makes the view pressable: a press calls it.
- `cursor`, `order`, `span`, `layout` and the values a phone does not draw (`position="fixed"`, a `grid`,
  a `vw` length) are dropped, with a warning in development.
- `style` takes entries of the hybrid `StyleSheet`.
