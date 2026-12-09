# Card

A `Paper` surface with an optional icon, an overline title and a caption above its content, as in `@gild-ui/react`, in one of three variants: `paper`, `bracketBox` (square top-left and bottom-right corners with two brackets) and `interactive`. All `Paper`, `Flex` and style props pass through. **Client component** (the platform has no server).

```tsx
import { Card } from '@gild-ui/react-native/Card'
import { Typography } from '@gild-ui/react-native/Typography'

;<Card variant="bracketBox" icon="info" title="Status" caption="Updated today">
  <Typography>Everything is running.</Typography>
</Card>
```

Same props, slots (`root`, `title`, `caption`, `icon`) and owner state as the [web's](../../../react/src/Card/README.md). This is its own implementation of the same props, for the brackets.

## React Native

- The surface is this package's [Paper](../Paper/README.md): its elevation is the platform's shadow.
- `bracketBox`: a phone has no pseudo-elements, so the two brackets are two views placed on the top-left and bottom-right corners (`position: 'absolute'`, `space[1]` wide, two points of `border.primary`), drawn after the content, over it, and out of touch (`pointerEvents: 'none'`) and of the screen reader. The corners are on the physical sides, as on the web.
- `interactive`: its hover has no phone form, and the surface is not pressable, so it draws as `paper`.
- `iconProps`, `titleProps` and `captionProps` reach this package's `Icon` and `Typography`; the `style` of `slotProps.icon`, `.title` and `.caption` comes after theirs.
- `theme.components.Card` applies, and so does `theme.components.Paper` under it; `theme.defaults.cardVariant` is the variant when none is given.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
