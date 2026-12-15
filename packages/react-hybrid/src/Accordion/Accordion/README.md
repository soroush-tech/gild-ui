# Accordion

A heading that opens and closes a region, written once for the web and a phone. The first child is the
`AccordionSummary`, a button in a heading; the rest is the region it opens, named by the summary, which says
whether it is open. Open or closed it owns, until `isExpanded` takes it over. Client component.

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

The props, slots (`root`, `region`) and owner state of the
[web's Accordion](../../../../react/src/Accordion/Accordion/README.md). The family: `AccordionSummary`,
`AccordionDetails`, `AccordionActions` and `AccordionGroup`, from the same entry.

## On a phone

- The root is a view with the web's surface: the background (`bg`, else `theme.defaults.surfaceBg`), a thin
  border of `theme.border.default` and the corners (`theme.defaults.surfaceRadius`), its content cut off at
  them.
- Its texts take `textColor` (else `theme.defaults.textColor`) from the accordion's scope, as the web's
  inherit it: a string of the details or the actions, what the summary says, and a text of yours with no
  colour of its own. The summary's icon is drawn in it.
- The region is a view with `role="region"`, its `id` and `aria-labelledby` the summary's, in this package's
  `Collapse`: closed, it is nothing tall and hidden from touch and the screen reader. `transition` takes
  another component, as on the web.
- `onChange` is called with the press event of the summary and the state it asks for.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
