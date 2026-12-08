# AccordionGroup

A column of accordions, as in `@gild-ui/react`, that move by the keys - ArrowDown and ArrowUp step between their summaries, round the ends, Home and End go to the first and the last, and one that is off is skipped - and, with `isExclusive`, keep one open at a time. An accordion given `isExpanded` is its owner's, and the group leaves it alone. **Server-renderable**; the keys work in the browser.

```vue
<script setup lang="ts">
import {
  Accordion,
  AccordionDetails,
  AccordionGroup,
  AccordionSummary,
} from '@gild-ui/vue/Accordion'
</script>

<template>
  <AccordionGroup is-exclusive variant="attached">
    <Accordion>
      <AccordionSummary>Shipping</AccordionSummary>
      <AccordionDetails>It leaves on Monday.</AccordionDetails>
    </Accordion>
    <Accordion>
      <AccordionSummary>Returns</AccordionSummary>
      <AccordionDetails>Within thirty days.</AccordionDetails>
    </Accordion>
  </AccordionGroup>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../../react/src/Accordion/AccordionGroup/README.md); the markup is the web's for the same props. `theme.components.AccordionGroup` styles the root and sets the defaults of `isExclusive` and `variant`.

## Vue

- The accordions are the default slot; the group gives them its state with `provide`.
- `isExclusive` is a boolean (`is-exclusive`); `variant` is `'separated'` or `'attached'`.
- `class`, `data-*` and `aria-*` attributes and the listeners go on the root, with `style`; the space props are attributes in camelCase.
