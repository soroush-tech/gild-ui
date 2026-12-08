import { growOutScale } from '@gild-ui/shared/styles/Grow'
import { platform } from '../../test/platform'
import { transitionCases } from '../../test/transition'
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
})
