import { transitionCases } from '../transition/describeTransition'
import { Fade } from '.'

describe('Fade (a transition of a phone)', () => {
  transitionCases(Fade, { out: { opacity: 0 }, shown: { opacity: 1 } })
})
