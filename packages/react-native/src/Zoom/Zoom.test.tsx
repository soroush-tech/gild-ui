import { transitionCases } from '../transition/describeTransition'
import { Zoom } from '.'

describe('Zoom (a transition of a phone)', () => {
  transitionCases(Zoom, {
    out: { transform: [{ scale: 0 }] },
    shown: { transform: [{ scale: 1 }] },
  })
})
