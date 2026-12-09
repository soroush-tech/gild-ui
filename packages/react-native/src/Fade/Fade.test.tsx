import { mountTransition, transitionCases, view } from '../transition/describeTransition'
import { painted } from '../../vitest.react-native'
import { Fade } from '.'

describe('Fade (a transition of a phone)', () => {
  transitionCases(Fade, { out: { opacity: 0 }, shown: { opacity: 1 } })

  it('moves its opacity alone, never a transform', () => {
    mountTransition(
      <Fade>
        <span>Hello</span>
      </Fade>
    )
    expect(painted(view())).toEqual({ opacity: 0, pointerEvents: 'none' })
  })
})
