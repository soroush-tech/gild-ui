import type { FadeOwnProps } from '@gild-ui/shared/props/Fade'
import type { TransitionEmits } from '../useTransition'
import type { TransitionSlots } from '../useTransitionChild'

/** The props of `Fade`: its own props. The one element that moves is the default slot. */
export type FadeProps = FadeOwnProps

/** The slots of the `Fade` component: the one element that moves. */
export type FadeSlots = TransitionSlots

/** What a `Fade` emits: `enter`, `entering`, `entered`, `exit`, `exiting` and `exited`, each with the node it moves. */
export type FadeEmits = TransitionEmits
