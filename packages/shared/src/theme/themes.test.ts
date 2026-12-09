import { describe, expect, it } from 'vitest'
import { darkTheme as coreDarkTheme } from '@gild-ui/core/theme'
import { darkTheme } from './themes'

describe('darkTheme', () => {
  it("is the core's dark theme, the same object", () => {
    expect(darkTheme).toBe(coreDarkTheme)
  })
})
