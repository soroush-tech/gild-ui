# Quote

A View with a 2px primary border on the side its text starts (the left, the right right to left), for
quotations, terminal readouts and the blockquotes of markdown, written once for the web and a phone.
Client component.

```tsx
import { Quote } from '@gild-ui/react-hybrid/Quote'
import { Typography } from '@gild-ui/react-hybrid/Typography'

;<Quote pl={2}>
  <Typography>Simplicity is prerequisite for reliability.</Typography>
</Quote>
```

The props, slot (`root`) and owner state of the [web's Quote](../../../react/src/Quote/README.md): the props
of [View](../View/README.md).

## On a phone

- The web's `border-inline-start` is the platform's `borderStartWidth` and `borderStartColor`, which the
  platform mirrors right to left as the web does, with or without the `rtl()` plugin.
- The style props of View resolve against the theme to real values, as for [View](../View/README.md).
- **Changed:** `theme.components.View` applies under `theme.components.Quote`, as on the web;
  `@gild-ui/react-native`'s Quote took only its own.
- `aria-*`, `role`, `data-testid` (as `testID`), `className` and `data-*`: as for View.
