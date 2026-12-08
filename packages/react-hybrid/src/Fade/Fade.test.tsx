import { platform } from '../../test/platform'
import { mountTransition, transitionCases } from '../../test/transition'
import { View } from '../View'
import { Fade } from '.'

describe('Fade', () => {
  transitionCases(Fade, { out: { opacity: 0 }, shown: { opacity: 1 } })

  it('moves its opacity only, never a transform', () => {
    mountTransition(
      <Fade>
        <View data-testid="child" />
      </Fade>
    )
    const { painted } = platform.mover('child')
    expect(painted.transitionProperty).toBe('opacity')
    expect(painted.transform).toBe(platform.select({ web: 'none', native: undefined }))
  })
})
