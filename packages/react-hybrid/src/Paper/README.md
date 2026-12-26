# Paper

A surface of the theme, written once for the web and a phone: a column with the background
(`theme.defaults.surfaceBg`), the corners (`theme.defaults.surfaceRadius`), a padding of `2` and the shadow of
its `elevation` (`0` to `24`, `1` by default). On the web its text is its theme's `text.initial`, so a
`Paper` under a provider of another theme than the page's is read in its own. Client component.

```tsx
import { Paper } from '@gild-ui/react-hybrid/Paper'

;<Paper elevation={3} borderColor="light" borderWidth="thin" />
```

The props, slot (`root`) and owner state of the [web's Paper](../../../react/src/Paper/README.md): a `Flex`
column with the `box-shadow` of `theme.shadows[elevation]` on the web.

## On a phone

- `elevation` is the platform's shadow, from `theme.shadow`: on iOS `shadowColor`, `shadowOffset` (`0`,
  `elevation`), `shadowOpacity` and `shadowRadius` (`elevation`), on Android `elevation`. `0` draws none.
  `theme.shadows` (the web's `box-shadow` strings) is not read.
- The style props of `View` and `Flex` resolve against the theme to real values; the border (`borderColor`,
  `borderWidth`, `borderStyle`) is View's. A phone draws the `solid`, `dotted` and `dashed` borders only: any
  other `borderStyle` is dropped, with a warning in development.
- `transition` runs on the motion driver of `configure({ animated })`, where `@gild-ui/react-native` ignored
  it. Without the driver it is dropped, and the engine warns in development.
- `as` takes a tag for what it means, as for [View](../View/README.md).
- `theme.components.Paper` applies, and so do `theme.components.Flex` and `View`, below it, as on the web.
- `aria-*`, `role`, `data-testid` (as `testID`), `className` and `data-*`: as for [View](../View/README.md).
