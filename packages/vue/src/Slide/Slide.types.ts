import type { SlideOwnProps } from '@gild-ui/shared/props/Slide'
import type { TransitionEmits } from '../useTransition'
import type { TransitionSlots } from '../useTransitionChild'

export type { SlideDirection } from '@gild-ui/shared/props/Slide'

/** The props of `Slide`: its own props. The one element that moves is the default slot. */
export type SlideProps = SlideOwnProps

/** The slots of the `Slide` component: the one element that moves. */
export type SlideSlots = TransitionSlots

/** What a `Slide` emits: `enter`, `entering`, `entered`, `exit`, `exiting` and `exited`, each with the node it moves. */
export type SlideEmits = TransitionEmits
