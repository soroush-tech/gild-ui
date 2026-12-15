import { mountTransition, transitionCases, view } from '../transition/describeTransition'
import { painted } from '../../vitest.react-native'
import { Grow } from '.'

describe('Grow (a transition of a phone)', () => {
  transitionCases(Grow, {
    out: { opacity: 0, transform: [{ scale: 0.75 }] },
    shown: { opacity: 1, transform: [{ scale: 1 }] },
  })

  it('moves its opacity and its scale, and nothing else', () => {
    mountTransition(
      <Grow>
        <span>Hello</span>
      </Grow>
    )
    expect(painted(view())).toEqual({
      opacity: 0,
      transform: [{ scale: 0.75 }],
      pointerEvents: 'none',
    })
  })
})
