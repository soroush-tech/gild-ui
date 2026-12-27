# AccordionSummary

The header of an `Accordion`, written once for the web and a phone: a button in a heading that opens and
closes it, with `aria-expanded` and `aria-controls` for its region, and an icon that turns over while it is
open. It must be inside an `Accordion`. Client component.

```tsx
import { Accordion, AccordionDetails, AccordionSummary } from '@gild-ui/react-hybrid/Accordion'

;<Accordion>
  <AccordionSummary headingLevel={2}>Shipping</AccordionSummary>
  <AccordionDetails>It leaves on Monday.</AccordionDetails>
</Accordion>
```

The props, slots (`root`, `button`, `content`, `icon`) and owner state of the
[web's AccordionSummary](../../../../react/src/Accordion/AccordionSummary/README.md).

## On a phone

- The heading is a view with `role="heading"`: a phone draws a heading's tag as a text, which cannot hold
  the button. A phone's heading has no level: `headingLevel` is not told there. On the web it is the `h3`
  (or the `h` of `headingLevel`) of `@gild-ui/react`.
- The button is the platform's pressable, a button with `aria-expanded` and its `id` the region's
  `aria-labelledby`; `aria-controls` is passed and has no meaning on a phone.
- What it says takes the accordion's text colour from its scope; the icon is `expand_more` of `Icon`, the
  size of the body text (`theme.fontSizes[2]`, where the web's `@gild-ui/react` takes `1em`), in the same
  colour, turned over while open in the theme's short time, by the motion driver on a phone (at once with
  none, or for a user who asked for less motion). `expandIcon` takes another.
- Off (the accordion's `disabled`), the button is disabled and drawn at half opacity.
- `aria-*` and `data-testid` (as `testID`) go on the button; `className` and the other `data-*` are accepted
  and ignored.
