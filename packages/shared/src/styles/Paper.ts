import { createShouldForwardProp } from './shouldForwardProp'
import { system } from '@soroush.tech/styled-system'

// aspectRatio needs no manual wiring since @soroush.tech/styled-system 5.8.0 - it
// arrives through View's `layout` parser and `LayoutProps`.
export const paperShouldForwardProp = createShouldForwardProp([
  'elevation',
  'transition',
  'borderColor',
  'borderWidth',
  'borderStyle',
])

/** The surface of a Paper: its shadow, its transition and its border, resolved against the theme. */
export const paperStyles = system({
  elevation: { property: 'boxShadow', scale: 'shadows' },
  transition: { property: 'transition' },
  borderColor: { property: 'borderColor', scale: 'border' },
  borderWidth: { property: 'borderWidth', scale: 'borderWidths' },
  borderStyle: { property: 'borderStyle' },
})
