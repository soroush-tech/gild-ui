# AccordionGroup

A column of accordions, written once for the web and a phone, that, with `isExclusive`, keep one open at a
time; on the web the arrows, Home and End move between their summaries. An accordion given `isExpanded` is
its owner's, and the group leaves it alone. Client component.

```tsx
import {
  Accordion,
  AccordionDetails,
  AccordionGroup,
  AccordionSummary,
} from '@gild-ui/react-hybrid/Accordion'

;<AccordionGroup isExclusive variant="attached">
  <Accordion>
    <AccordionSummary>Shipping</AccordionSummary>
    <AccordionDetails>It leaves on Monday.</AccordionDetails>
  </Accordion>
  <Accordion>
    <AccordionSummary>Returns</AccordionSummary>
    <AccordionDetails>Within thirty days.</AccordionDetails>
  </Accordion>
</AccordionGroup>
```

The props, slot (`root`) and owner state of the
[web's AccordionGroup](../../../../react/src/Accordion/AccordionGroup/README.md).

## On a phone

- The root is a column with a gap of `theme.space[1]`, or none when `'attached'`.
- **Attached, the group tells each accordion where it sits, on both platforms**, and each draws its joints:
  every one after the first without its top border and its top corners, every one before the last without
  its bottom corners. The web's `@gild-ui/react` counts the elements of the page (`:first-of-type`); this
  counts the group's children, the same in a plain group, and right for an accordion wrapped in an element
  of yours.
- The keys of the web (the arrows, Home and End between the summaries) have no phone form: the screen
  reader's own gestures go from one summary to the next.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
