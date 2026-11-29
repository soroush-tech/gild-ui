import { describe, expect, it } from 'vitest'
import { baseTheme, createTheme, defineThemes } from '@gild-ui/core/theme'

// What a server component reads: the engine's base theme, with no provider above it. It reads an
// app-only token (`chart.grid`, which the built-in theme lacks) from the default theme
// `defineThemes` recorded. The theme module runs before the engine module, and options.default names the theme.
type Chart = { chart: { grid: string } }
const own = (grid: string) =>
  ({ ...createTheme(baseTheme, { name: grid }), chart: { grid } }) as typeof baseTheme & Chart
const grid = (theme: unknown) => (theme as Partial<Chart>).chart?.grid

describe('the base theme of a server component', () => {
  it('is the app default theme when the theme module runs first', async () => {
    defineThemes({ light: own('#111111'), dark: own('#222222') }, {}, { default: 'dark' })
    const { useTheme } = await import('./styleEngine')
    expect(grid(useTheme())).toBe('#222222')
  })
})
