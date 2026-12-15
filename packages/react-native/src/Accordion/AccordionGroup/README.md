# AccordionGroup

A column of accordions, as in `@gild-ui/react`, that, with `isExclusive`, keep one open at a time. An accordion given `isExpanded` is its owner's, and the group leaves it alone. **Client component** (the platform has no server).

```tsx
import {
  Accordion,
  AccordionDetails,
  AccordionGroup,
  AccordionSummary,
} from '@gild-ui/react-native/Accordion'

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

Same props, slot (`root`) and owner state as the [web's](../../../../react/src/Accordion/AccordionGroup/README.md). This is its own implementation of the same props.

## React Native

- The root is a column of the platform with a gap of `theme.space[1]`, or none when `'attached'`.
- A phone has no `:first-of-type`: attached, the group tells each accordion where it sits, and each draws its joints - every one after the first without its top border and its top corners, every one before the last without its bottom corners.
- The keys of the web (the arrows, Home and End between the summaries) have no phone form: the screen reader's own gestures go from one summary to the next.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
