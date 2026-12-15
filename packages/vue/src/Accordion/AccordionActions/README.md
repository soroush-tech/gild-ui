# AccordionActions

The foot of an `Accordion` region, as in `@gild-ui/react`: its buttons, at the end of a row, padded at its sides while the accordion has gutters. It must be inside an `Accordion`. **Server-renderable.**

```vue
<template>
  <Accordion>
    <AccordionSummary>Shipping</AccordionSummary>
    <AccordionDetails>It leaves on Monday.</AccordionDetails>
    <AccordionActions>
      <Button variant="text">Track</Button>
    </AccordionActions>
  </Accordion>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../../react/src/Accordion/AccordionActions/README.md); the markup is the web's for the same props. `theme.components.AccordionActions` styles the root.

## Vue

- The buttons are the default slot; `class`, `data-*` and `aria-*` attributes go on the root, with `style`.
