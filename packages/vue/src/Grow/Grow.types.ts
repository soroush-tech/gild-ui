import type { GrowOwnProps } from '@gild-ui/shared/props/Grow'
import type { TransitionEmits } from '../useTransition'
import type { TransitionSlots } from '../useTransitionChild'

/** The props of `Grow`: its own props. The one element that moves is the default slot. */
export type GrowProps = GrowOwnProps

/** The slots of the `Grow` component: the one element that moves. */
export type GrowSlots = TransitionSlots

/** What a `Grow` emits: `enter`, `entering`, `entered`, `exit`, `exiting` and `exited`, each with the node it moves. */
export type GrowEmits = TransitionEmits
