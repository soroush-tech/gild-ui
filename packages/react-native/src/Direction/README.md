# Direction

A subtree laid out in a direction of its own: a right-to-left screen in a left-to-right app, or one block in the other language. Renders as a platform `View` whose style is `{ direction }`. **Client component** (the platform has no server).

```tsx
import { Direction } from '@gild-ui/react-native/Direction'
import { Typography } from '@gild-ui/react-native/Typography'

;<Direction dir="rtl">
  <Typography>Laid out from the right</Typography>
</Direction>
```

The same component as the web's `Direction` of `@gild-ui/react/Direction`, described with right to left in [the engine docs](../../../react/docs/engine.md#right-to-left).

## Props

| Prop       | Type             | What it is                                                               |
| ---------- | ---------------- | ------------------------------------------------------------------------ |
| `dir`      | `'ltr' \| 'rtl'` | Required. The direction of what it holds: the `direction` of its `View`. |
| `children` | `ReactNode`      | What is laid out in that direction.                                      |

## React Native

- **The platform mirrors the layout** of the subtree at once: rows, margins, paddings and positions follow `direction`. The direction of the whole app is the platform's (`I18nManager`).
- **With `rtl()` given to `configure`** (`@gild-ui/react-native/engine`), what the platform does not mirror flips as well: a `translateX`, the width of a shadow offset, `textAlign`. The plugin never flips layout itself.
- **`dir({ ltr, rtl })`** picks its side from the nearest `Direction`, and `keep(value)` is the value itself in both directions.
- A `Direction` inside another sets its own subtree.
