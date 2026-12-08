import type { ZoomOwnProps } from '@gild-ui/shared/props/Zoom'
import type { TransitionEmits } from '../useTransition'
import type { TransitionSlots } from '../useTransitionChild'

/** The props of `Zoom`: its own props. The one element that moves is the default slot. */
export type ZoomProps = ZoomOwnProps

/** The slots of the `Zoom` component: the one element that moves. */
export type ZoomSlots = TransitionSlots

/** What a `Zoom` emits: `enter`, `entering`, `entered`, `exit`, `exiting` and `exited`, each with the node it moves. */
export type ZoomEmits = TransitionEmits
