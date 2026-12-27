import { describe, expect, it } from 'vitest'
import { alpha } from '@umber-style/core'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { controlThumbShadow } from './controlThumb'

describe('controlThumbShadow', () => {
  it.each([lightTheme, darkTheme])(
    "draws three layers of the $name theme's shadow colour",
    (theme) => {
      const { color } = theme.shadow
      expect(controlThumbShadow(theme)).toBe(
        `0px 2px 1px -1px ${alpha(color, 0.2)},0px 1px 1px 0px ${alpha(color, 0.14)},0px 1px 3px 0px ${alpha(color, 0.12)}`
      )
    }
  )
})
