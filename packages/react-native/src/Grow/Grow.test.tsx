import { transitionCases } from '../transition/describeTransition'
import { Grow } from '.'

describe('Grow (a transition of a phone)', () => {
  transitionCases(Grow, {
    out: { opacity: 0, transform: [{ scale: 0.75 }] },
    shown: { opacity: 1, transform: [{ scale: 1 }] },
  })
})
