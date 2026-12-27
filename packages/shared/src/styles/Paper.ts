import { createShouldForwardProp } from './shouldForwardProp'
import { get, system } from '@soroush.tech/styled-system'
import type { Theme } from '../theme/themes'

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

/**
 * The text of a Paper: its theme's own, as a surface sets the color it is read in with the background it
 * draws - a Paper in a theme other than the page's (a provider inside another one) would otherwise take
 * the page's text.
 */
export const paperTextStyles = ({ theme }: { theme: Pick<Theme, 'text'> }) => ({
  color: get(theme, 'text.initial'),
})
