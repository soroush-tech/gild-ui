# Accordion

Headings that open and close a region of content, as in `@gild-ui/react`: the entry `@gild-ui/react-native/Accordion` has the whole family. An `Accordion` is one heading and its region; its first child is the `AccordionSummary` - a button in a heading - and the rest is what it opens: `AccordionDetails`, the padded body, and `AccordionActions`, the buttons at its foot. An `AccordionGroup` is a column of them that, with `isExclusive`, keeps one open at a time. **Client component** (the platform has no server).

```tsx
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionGroup,
  AccordionSummary,
} from '@gild-ui/react-native/Accordion'
import { Button } from '@gild-ui/react-native/Button'

;<AccordionGroup isExclusive>
  <Accordion>
    <AccordionSummary>Shipping</AccordionSummary>
    <AccordionDetails>It leaves on Monday.</AccordionDetails>
    <AccordionActions>
      <Button variant="text">Track</Button>
    </AccordionActions>
  </Accordion>
  <Accordion>
    <AccordionSummary>Returns</AccordionSummary>
    <AccordionDetails>Within thirty days.</AccordionDetails>
  </Accordion>
</AccordionGroup>
```

The same props, slots and owner states as the web's [Accordion](../../../react/src/Accordion/) family, drawn with the platform's views. Each member's README has its props and what a phone does differently:

- [Accordion](./Accordion/README.md): one heading and its region.
- [AccordionSummary](./AccordionSummary/README.md): the button in a heading that opens and closes it.
- [AccordionDetails](./AccordionDetails/README.md): the padded body of the region.
- [AccordionActions](./AccordionActions/README.md): the buttons at the foot of the region.
- [AccordionGroup](./AccordionGroup/README.md): a column of accordions, one open at a time with `isExclusive`.
