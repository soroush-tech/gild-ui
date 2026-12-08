# AccordionSummary

The header of an `Accordion`, as in `@gild-ui/react`: a button in a heading that opens and closes it, with `aria-expanded` and `aria-controls` for its region, and an icon that turns over as it opens. Enter and Space press it, as they press any button; in an `AccordionGroup` the arrows, Home and End move between summaries. It must be inside an `Accordion`. **Server-renderable.**

```vue
<template>
  <Accordion>
    <AccordionSummary :headingLevel="2">
      Shipping
      <template #expandIcon><Icon name="add" size="1em" color="inherit" /></template>
    </AccordionSummary>
    <AccordionDetails>It leaves on Monday.</AccordionDetails>
  </Accordion>
</template>
```

Same props, slots (`root`, `button`, `content`, `icon`) and owner state as the [web's](../../../../react/src/Accordion/AccordionSummary/README.md); the markup is the web's for the same props. `theme.components.AccordionSummary` styles the slots and sets the default of `headingLevel`.

## Vue

- What it says is the default slot; `expandIcon` is a slot of the same name (the `expand_more` icon by default).
- `class` and `style` go on the heading, the root; `data-*` and `aria-*` attributes and the listeners go on the button, the element the user works. Its own `aria-expanded` and `aria-controls` win over ones it is given.
