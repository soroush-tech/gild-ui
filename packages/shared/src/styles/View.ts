import { createShouldForwardProp, props } from './shouldForwardProp'
import {
  border,
  position,
  span,
  layoutFrame,
  system,
  space,
  layout,
  typography,
} from '@soroush.tech/styled-system'

// aspectRatio needs no manual wiring since @soroush.tech/styled-system 5.8.0 - it
// arrives through the `layout` parser and `LayoutProps`.
export const viewShouldForwardProp = createShouldForwardProp([
  ...props,
  'cursor',
  'order',
  'layout',
])

// bg → theme.background / borderColor → theme.border / opacity + cursor + order → raw
const colorSystem = system({
  bg: { property: 'backgroundColor', scale: 'background' },
  borderColor: { property: 'borderColor', scale: 'border' },
  opacity: { property: 'opacity' },
  cursor: { property: 'cursor' },
  order: { property: 'order' },
})

/**
 * The style props of a View, in the order they are written. `layoutFrame` last: `layout` owns the
 * inline padding and max width it writes. Grid and Flex add the columns on top of this frame.
 */
export const viewSystemProps = [
  space,
  layout,
  typography,
  border,
  colorSystem,
  position,
  span,
  layoutFrame,
]
