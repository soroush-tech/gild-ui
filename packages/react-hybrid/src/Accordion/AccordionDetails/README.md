# AccordionDetails

What an `Accordion` opens, written once for the web and a phone: the padded body of its region, padded at its
sides while the accordion has gutters. It must be inside an `Accordion`. Client component.

```tsx
import { Accordion, AccordionDetails, AccordionSummary } from '@gild-ui/react-hybrid/Accordion'

;<Accordion>
  <AccordionSummary>Shipping</AccordionSummary>
  <AccordionDetails>It leaves on Monday.</AccordionDetails>
</Accordion>
```

The props, slot (`root`) and owner state of the
[web's AccordionDetails](../../../../react/src/Accordion/AccordionDetails/README.md).

## On a phone

- The root is a view with the web's padding. A string among its children is drawn as a text in the
  accordion's text colour.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
