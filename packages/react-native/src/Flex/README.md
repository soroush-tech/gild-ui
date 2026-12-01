# Flex

A column of the platform `View` with the flexbox props, as in `@gild-ui/react`: a column by default, a row with `flexDirection="row"`.

```tsx
import { Flex } from '@gild-ui/react-native/Flex'

;<Flex flexDirection="row" gap={1} alignItems="center" />
```

## React Native

- `gap`, `p`, `m` and the flexbox props are real values from the theme.
- `layout` (the page frame) and `bg` behave as on the web: `bg` is a `View` prop, not a `Flex` one.
- `aria-*`, `role`, `data-testid` (as `testID`), `className` and `data-*`: as for [View](../View/README.md).
