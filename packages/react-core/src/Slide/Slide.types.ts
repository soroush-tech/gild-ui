import type { SlideOwnProps } from '@gild-ui/shared/props/Slide'
import type { TransitionProps } from '../utils/useTransition'

export type { SlideDirection } from '@gild-ui/shared/props/Slide'

/** The props of `Slide`: a transition's, the edge it slides from, and one child that holds a `ref` and takes a `style`. */
export interface SlideProps extends TransitionProps, SlideOwnProps {}
