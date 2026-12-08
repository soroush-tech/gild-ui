# AccordionDetails

What an `Accordion` opens, as in `@gild-ui/react`: the padded body of its region, padded at its sides while the accordion has gutters. It must be inside an `Accordion`. **Client component** (the platform has no server).

```tsx
<Accordion>
  <AccordionSummary>Shipping</AccordionSummary>
  <AccordionDetails>It leaves on Monday.</AccordionDetails>
</Accordion>
```

Same props, slot (`root`) and owner state as the [web's](../../../../react/src/Accordion/AccordionDetails/README.md). This is its own implementation of the same props.

## React Native

- The root is a platform `View` with the web's padding. A phone draws no text outside a `Text`: a text that is its child (not in an element of its own) is put in a platform `Text` of the accordion's text color. A text in a fragment is not: write it in a `Typography`.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
