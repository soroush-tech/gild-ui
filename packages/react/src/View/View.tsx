import { styled } from '../style/styled'
import { withRootOverrides } from '../style/withRootOverrides'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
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
import type { ViewProps } from './View.types'

// aspectRatio needs no manual wiring since @soroush.tech/styled-system 5.8.0 - it
// arrives through the `layout` parser and `LayoutProps`.
const shouldForwardProp = createShouldForwardProp([...props, 'cursor', 'order', 'layout'])

// bg → theme.background / borderColor → theme.border / opacity + cursor + order → raw
const colorSystem = system({
  bg: { property: 'backgroundColor', scale: 'background' },
  borderColor: { property: 'borderColor', scale: 'border' },
  opacity: { property: 'opacity' },
  cursor: { property: 'cursor' },
  order: { property: 'order' },
})

const ViewRoot = styled('div', {
  name: 'View',
  label: 'View',
  shouldForwardProp,
  // layoutFrame last: `layout` owns the inline padding and max width it writes. Grid and Flex
  // add the columns on top of this frame.
  systemProps: [space, layout, typography, border, colorSystem, position, span, layoutFrame],
})<ViewProps>()

export const View = withRootOverrides(ViewRoot)
