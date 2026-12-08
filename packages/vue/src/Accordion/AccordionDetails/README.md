# AccordionDetails

What an `Accordion` opens, as in `@gild-ui/react`: the padded body of its region, padded at its sides while the accordion has gutters. It must be inside an `Accordion`. **Server-renderable.**

```vue
<template>
  <Accordion>
    <AccordionSummary>Shipping</AccordionSummary>
    <AccordionDetails>It leaves on Monday.</AccordionDetails>
  </Accordion>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../../react/src/Accordion/AccordionDetails/README.md); the markup is the web's for the same props. `theme.components.AccordionDetails` styles the root.

## Vue

- What the accordion opens is the default slot; `class`, `data-*` and `aria-*` attributes go on the root, with `style`.
