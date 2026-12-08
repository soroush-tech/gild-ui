import type { WithLayout } from './types'

/** A platform view calls `onLayout` itself: the component is the one it was. */
export const withLayout: WithLayout = (component) => component as never
