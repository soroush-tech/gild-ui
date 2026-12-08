import { describeTransition } from '../transition/describeTransition'
import { Grow } from '.'

describeTransition('Grow', Grow, {
  out: { opacity: 0, transform: [{ scale: 0.75 }] },
  shown: { opacity: 1, transform: [{ scale: 1 }] },
})
