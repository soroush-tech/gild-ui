# AccordionActions

The foot of an `Accordion` region, written once for the web and a phone: its buttons, at the end of a row,
padded at its sides while the accordion has gutters. It must be inside an `Accordion`. Client component.

```tsx
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionSummary,
} from '@gild-ui/react-hybrid/Accordion'

;<Accordion>
  <AccordionSummary>Shipping</AccordionSummary>
  <AccordionDetails>It leaves on Monday.</AccordionDetails>
  <AccordionActions>Track</AccordionActions>
</Accordion>
```

The props, slot (`root`) and owner state of the
[web's AccordionActions](../../../../react/src/Accordion/AccordionActions/README.md).

## On a phone

- The root is a row of views with the web's gap and padding, its buttons at the end
  (`justifyContent: 'flex-end'`, which `Direction` mirrors right to left). A string among its children is
  drawn as a text in the accordion's text colour.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
