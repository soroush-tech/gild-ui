# Accordion

A heading that opens and closes a region of content, as in `@gild-ui/react`. The first child is the `AccordionSummary` - a button in a heading - and the rest is the region it opens, named by the summary, which says whether it is open. The region opens and closes with `Collapse`, or the transition given. Open or closed it owns, until `isExpanded` takes it over. **Client component** (the platform has no server).

```tsx
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionSummary,
} from '@gild-ui/react-native/Accordion'
import { Button } from '@gild-ui/react-native/Button'

;<Accordion>
  <AccordionSummary>Shipping</AccordionSummary>
  <AccordionDetails>It leaves on Monday.</AccordionDetails>
  <AccordionActions>
    <Button variant="text">Track</Button>
  </AccordionActions>
</Accordion>
```

Same props, slots (`root`, `region`) and owner state as the [web's](../../../../react/src/Accordion/Accordion/README.md). This is its own implementation of the same props.

## React Native

- The root is a platform `View` with the web's surface: the background (`bg`, else `theme.defaults.surfaceBg`), a thin border of `theme.border.default` and the corners (`theme.defaults.surfaceRadius`), its content cut off at them.
- `textColor` is not a color of the root, which a phone's text does not take from a view: the accordion gives it to its parts, and the summary, the details and the actions draw their text in it.
- The region is a `View` with `role="region"`, its `id` and `aria-labelledby` the summary's, in the phone's `Collapse`: closed, it is nothing tall and hidden from touch and the screen reader. `transition` takes another component, as on the web.
- `onChange` is called with the press event of the summary and the state it asks for.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
