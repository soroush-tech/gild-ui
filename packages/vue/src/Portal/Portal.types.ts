import type { PortalOwnProps } from '@gild-ui/shared/props/Portal'
import type { Slot } from '../props'

/** The props of `Portal`: the container. The content is the default slot. */
export type PortalProps = PortalOwnProps

/** The slots of the `Portal` component: the content. */
export interface PortalSlots {
  default?: Slot
}
