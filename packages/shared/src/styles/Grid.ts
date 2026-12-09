import { createShouldForwardProp, props } from './shouldForwardProp'
import { grid, flexbox, layoutGrid, space } from '@soroush.tech/styled-system'

export const gridShouldForwardProp = createShouldForwardProp([...props, 'layout'])

/** The style props Grid adds to View's: the columns of `layout`, the grid and flexbox props, and the gaps. */
export const gridSystemProps = [layoutGrid, grid, flexbox, space]

/** A grid container. */
export const gridStyles = { display: 'grid' } as const
