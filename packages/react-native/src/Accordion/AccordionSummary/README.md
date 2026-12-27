# AccordionSummary

The header of an `Accordion`, as in `@gild-ui/react`: a button in a heading that opens and closes it, and says whether it is open, with an icon that turns over while it is open. It must be inside an `Accordion`. **Client component** (the platform has no server).

```tsx
<Accordion>
  <AccordionSummary headingLevel={2}>Shipping</AccordionSummary>
  <AccordionDetails>It leaves on Monday.</AccordionDetails>
</Accordion>
```

Same props, slots (`root`, `button`, `content`, `icon`) and owner state as the [web's](../../../../react/src/Accordion/AccordionSummary/README.md). This is its own implementation of the same props.

## React Native

- The root is a `View` with `role="heading"`; the button is a platform `Pressable` with `role="button"`, `aria-expanded`, and its `id` the region's `aria-labelledby`. `headingLevel` is accepted and not told: a phone's heading has no level. `aria-controls` is passed and has no meaning on a phone.
- What it says is a platform `Text` (`content`), in the accordion's text color; the icon is `expand_more` of `Icon`, of the theme's `md` icon size, in the same color, turned over (`rotate(180deg)`) while open, over the theme's short time with the motion driver (at once without one, or for a user who asked for less motion). `expandIcon` takes another.
- Off (the accordion's `disabled`), the button is disabled and drawn at half opacity.
- `aria-*` and `data-testid` (as `testID`) go on the button; `className` and the other `data-*` are accepted and ignored.
