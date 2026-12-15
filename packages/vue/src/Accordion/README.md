# Accordion

Headings that open and close a region of content, as in `@gild-ui/react`: the entry `@gild-ui/vue/Accordion` has the whole family. An `Accordion` is one heading and its region; its first child is the `AccordionSummary` - a button in a heading - and the rest is what it opens: `AccordionDetails`, the padded body, and `AccordionActions`, the buttons at its foot. An `AccordionGroup` is a column of them that, with `isExclusive`, keeps one open at a time. **Server-renderable**, closed or open as their props say; they open and close in the browser.

```vue
<script setup lang="ts">
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionGroup,
  AccordionSummary,
} from '@gild-ui/vue/Accordion'
import { Button } from '@gild-ui/vue/Button'
</script>

<template>
  <AccordionGroup is-exclusive>
    <Accordion>
      <AccordionSummary>Shipping</AccordionSummary>
      <AccordionDetails>It leaves on Monday.</AccordionDetails>
      <AccordionActions>
        <Button variant="text">Track</Button>
      </AccordionActions>
    </Accordion>
    <Accordion>
      <AccordionSummary>Returns</AccordionSummary>
      <AccordionDetails>Within thirty days.</AccordionDetails>
    </Accordion>
  </AccordionGroup>
</template>
```

The same props, slots and owner states as the web's [Accordion](../../../react/src/Accordion/) family; the markup is the web's for the same props. Each member's README has its props and its Vue forms:

- [Accordion](./Accordion/README.md): one heading and its region; `v-model:isExpanded`, the `change` event.
- [AccordionSummary](./AccordionSummary/README.md): the button in a heading that opens and closes it.
- [AccordionDetails](./AccordionDetails/README.md): the padded body of the region.
- [AccordionActions](./AccordionActions/README.md): the buttons at the foot of the region.
- [AccordionGroup](./AccordionGroup/README.md): a column of accordions, one open at a time with `isExclusive`.
