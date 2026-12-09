import { mountTransition, transitionCases, view } from '../transition/describeTransition'
import { painted } from '../../vitest.react-native'
import { Zoom } from '.'

describe('Zoom (a transition of a phone)', () => {
  transitionCases(Zoom, {
    out: { transform: [{ scale: 0 }] },
    shown: { transform: [{ scale: 1 }] },
  })

  it('moves its scale alone, never its opacity', () => {
    mountTransition(
      <Zoom>
        <span>Hello</span>
      </Zoom>
    )
    expect(painted(view())).toEqual({ transform: [{ scale: 0 }], pointerEvents: 'none' })
  })
})
