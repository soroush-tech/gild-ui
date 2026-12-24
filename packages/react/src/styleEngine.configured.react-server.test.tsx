import { describe, expect, it } from 'vitest'
import { darkTheme, createTheme } from '@gild-ui/core/theme'
import { configure } from './engine/configure'

// What a server component reads: the engine's base theme, with no provider above it. It is the
// default theme the app gave `configure`, an app-only token (`chart.grid`, which the built-in theme
// lacks) included.
type Chart = { chart: { grid: string } }
const own = { ...createTheme(darkTheme, { name: 'own' }), chart: { grid: '#222222' } }

describe('the base theme of a server component', () => {
  it('is the default theme the app gave configure', async () => {
    configure({ serverTheme: own as typeof darkTheme & Chart })
    const { getEngine, useTheme } = await import('@gild-ui/react-core/styleEngine')
    expect(getEngine().givenTheme).toBe(own)
    expect((useTheme() as unknown as Chart).chart.grid).toBe('#222222')
  })
})
