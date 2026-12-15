# Card

A `Paper` surface with an optional icon, an overline title and a caption above its content, as in `@gild-ui/react`, in one of three variants: `paper`, `bracketBox` (square top-left and bottom-right corners with two brackets) and `interactive` (the `secondary` background on hover). All `Paper`, `Flex` and style props pass through. **Server-renderable.**

```vue
<script setup lang="ts">
import { Card } from '@gild-ui/vue/Card'
import { Typography } from '@gild-ui/vue/Typography'
</script>

<template>
  <Card variant="bracketBox" icon="info" title="Status" caption="Updated today" :elevation="2">
    <Typography>Everything is running.</Typography>
  </Card>
</template>
```

Same props, slots (`root`, `title`, `caption`, `icon`) and owner state as the [web's](../../../react/src/Card/README.md); the markup is the web's for the same props. `theme.components.Card` styles the slots and sets the defaults of `variant`, `titleProps`, `captionProps` and `iconProps` (the instance's win); `theme.defaults.cardVariant` is the variant when none is given.

## Vue

- The content is the default slot. A `title` of text is a prop, drawn as an overline `Typography`; a title of any other content is the `title` slot, drawn as it is (a `ReactNode` title of the web).
- `iconProps`, `titleProps` and `captionProps` are the props of this package's `Icon` and `Typography`, in Vue's form (`class`, listeners); their `class` and `style` come before those of `slotProps.title`, `slotProps.caption` and `slotProps.icon`.
- `class`, `data-*` and `aria-*` attributes go on the surface; the style props (`p`, `bg`, `flexDirection`, ...) are attributes in camelCase, and `flexDirection` is `column` by default. `elevation` is Paper's prop.
- `theme.components.Paper`, `Flex` and `View` apply to the surface too, under `theme.components.Card`, as on the web.
