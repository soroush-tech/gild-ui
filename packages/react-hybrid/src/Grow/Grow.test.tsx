import { growOutScale } from '@gild-ui/shared/styles/Grow'
import { platform } from '../../test/platform'
import { mountTransition, transitionCases } from '../../test/transition'
import { View } from '../View'
import { Grow } from '.'

describe('Grow', () => {
  transitionCases(Grow, {
    out: {
      opacity: 0,
      transform: platform.select<unknown>({
        web: `scale(${growOutScale})`,
        native: [{ scale: growOutScale }],
      }),
    },
    shown: {
      opacity: 1,
      transform: platform.select<unknown>({ web: 'none', native: [{ scale: 1 }] }),
    },
  })

  it('moves its opacity and its scale together', () => {
    mountTransition(
      <Grow>
        <View data-testid="child" />
      </Grow>
    )
    expect(platform.mover('child').painted.transitionProperty).toBe('opacity, transform')
  })
})
