import type { SlideOwnProps } from '@gild-ui/shared/props/Slide'
import type { TransitionProps } from '../hooks/useTransition'

export type { SlideDirection } from '@gild-ui/shared/props/Slide'

/** The props of `Slide`: one child, when and how it moves, and from which edge. The web declares them in its `Slide.tsx`. */
export interface SlideProps extends TransitionProps, SlideOwnProps {}
