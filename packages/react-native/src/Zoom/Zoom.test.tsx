import { describeTransition } from '../transition/describeTransition'
import { Zoom } from '.'

describeTransition('Zoom', Zoom, {
  out: { transform: [{ scale: 0 }] },
  shown: { transform: [{ scale: 1 }] },
})
