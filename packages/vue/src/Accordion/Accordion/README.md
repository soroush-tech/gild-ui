# Accordion

A heading that opens and closes a region of content, as in `@gild-ui/react`. The first child of the default slot is the `AccordionSummary` - a button in a heading - and the rest is the region it opens: a `role="region"` named by the summary, which in turn carries `aria-expanded` and `aria-controls`. The region opens and closes with `Collapse`, or the transition given. Open or closed it owns, until `isExpanded` takes it over. **Server-renderable**, closed or open as its props say; it opens and closes in the browser.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionSummary,
} from '@gild-ui/vue/Accordion'
import { Button } from '@gild-ui/vue/Button'

const isOpen = ref(false)
</script>

<template>
  <Accordion v-model:isExpanded="isOpen">
    <AccordionSummary>Shipping</AccordionSummary>
    <AccordionDetails>It leaves on Monday.</AccordionDetails>
    <AccordionActions>
      <Button variant="text">Track</Button>
    </AccordionActions>
  </Accordion>
</template>
```

Same props, slots (`root`, `region`) and owner state as the [web's](../../../../react/src/Accordion/Accordion/README.md); the markup is the web's for the same props. `theme.components.Accordion` styles the slots and sets the defaults of `hasGutters`, `borderRadius`, `bg` and `textColor`.

## Vue

- The summary and what it opens are the default slot (`children` of the web): its first child is the summary, the rest the region; fragments and `v-for` lists are opened, and comments (a `v-if` that is off) are left out, as the web leaves out `null`.
- `onChange` of the web is the `change` event, `(event, isExpanded)`. `isExpanded` takes `v-model:isExpanded` (`update:isExpanded`, with the state the summary asks for); given, the accordion is its owner's.
- `isExpanded`, `defaultExpanded`, `disabled` and `hasGutters` are booleans (`<Accordion disabled>`).
- `transition` takes a Vue component that takes `isShown` and `shouldAppear`, and draws its default slot (the region) while shown.
- `class`, `data-*` and `aria-*` attributes go on the root, with `style`; the space props (`m`, `px`, ...) are attributes in camelCase.
