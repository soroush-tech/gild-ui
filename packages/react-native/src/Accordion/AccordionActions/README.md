# AccordionActions

The foot of an `Accordion` region, as in `@gild-ui/react`: its buttons, at the end of a row, padded at its sides while the accordion has gutters. It must be inside an `Accordion`. **Client component** (the platform has no server).

```tsx
<Accordion>
  <AccordionSummary>Shipping</AccordionSummary>
  <AccordionDetails>It leaves on Monday.</AccordionDetails>
  <AccordionActions>
    <Button variant="text">Track</Button>
  </AccordionActions>
</Accordion>
```

Same props, slot (`root`) and owner state as the [web's](../../../../react/src/Accordion/AccordionActions/README.md). This is its own implementation of the same props.

## React Native

- The root is a row of the platform with the web's gap and padding, its buttons at the end (`justifyContent: 'flex-end'`, which `Direction` mirrors right to left). A text that is its child is put in a platform `Text` of the accordion's text color.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
