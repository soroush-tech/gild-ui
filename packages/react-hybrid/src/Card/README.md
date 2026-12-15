# Card

A Paper surface with an optional icon, an overline title and a caption above its content, written once for
the web and a phone, in one of three variants: `paper`, `bracketBox` (two corner brackets) and `interactive`
(the secondary background under the pointer). Client component.

```tsx
import { Card } from '@gild-ui/react-hybrid/Card'

;<Card variant="bracketBox" icon="code" title="Build" caption="Written once.">
  Content
</Card>
```

The props, slots (`root`, `title`, `caption`, `icon`) and owner state of the
[web's Card](../../../react/src/Card/README.md).

## On a phone

- The surface is this package's [Paper](../Paper/README.md): its elevation is the platform's shadow.
- `bracketBox`: the two brackets are two views placed on the top-left and bottom-right corners
  (`position: 'absolute'`, `space[1]` wide, two points of `border.primary`), drawn after the content, over it,
  and out of touch (`pointerEvents: 'none'`) and of the screen reader. The corners are on the physical sides,
  as on the web. **The web draws the same two views** (`aria-hidden`), where `@gild-ui/react` draws two
  pseudo-elements: the card holds two more elements, and looks the same.
- `interactive`: its hover has no phone form, and the surface is not pressable, so it draws as `paper`.
- `iconProps`, `titleProps` and `captionProps` reach this package's `Icon` and `Typography`; the `style` of
  `slotProps.icon`, `.title` and `.caption` comes after theirs and is merged with it, on both platforms (the
  web's `@gild-ui/react` replaces it).
- `theme.components.Card` applies, and so does `theme.components.Paper` under it;
  `theme.defaults.cardVariant` is the variant when none is given.
- `aria-*`, `role`, `data-testid` (as `testID`), `className` and `data-*`: as for [View](../View/README.md).
