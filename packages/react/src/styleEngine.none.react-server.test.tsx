import { describe, expect, it } from 'vitest'
import { baseTheme } from '@gild-ui/core/theme'

// What a server component reads: the engine's base theme, with no provider above it. The app
// defines no themes, so it is the built-in theme, which has no app-only token (`chart.grid`).
describe('the base theme of a server component', () => {
  it('is the built-in theme when the app defines no themes', async () => {
    const { getEngine, useTheme } = await import('./styleEngine')
    expect(getEngine().givenTheme).toBe(baseTheme)
    expect((useTheme() as unknown as { chart?: unknown }).chart).toBeUndefined()
  })
})
