import { zoomOutScale } from '@gild-ui/shared/styles/Zoom'
import { platform } from '../../test/platform'
import { mountTransition, transitionCases } from '../../test/transition'
import { View } from '../View'
import { Zoom } from '.'

describe('Zoom', () => {
  transitionCases(Zoom, {
    out: {
      transform: platform.select<unknown>({
        web: `scale(${zoomOutScale})`,
        native: [{ scale: zoomOutScale }],
      }),
    },
    shown: { transform: platform.select<unknown>({ web: 'none', native: [{ scale: 1 }] }) },
  })

  it('moves its scale only, never its opacity', () => {
    mountTransition(
      <Zoom>
        <View data-testid="child" />
      </Zoom>
    )
    const { painted } = platform.mover('child')
    expect(painted.transitionProperty).toBe('transform')
    expect(painted.opacity).toBe(platform.select<unknown>({ web: 1, native: undefined }))
  })
})
