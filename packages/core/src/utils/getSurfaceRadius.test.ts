import { describe, it, expect } from 'vitest'
import { darkTheme } from '../theme/darkTheme'
import { createTheme } from '../theme/createTheme'
import { getSurfaceRadius } from './getSurfaceRadius'

describe('getSurfaceRadius', () => {
  it('is square by default, the theme surface radius, and a radius asked for first', () => {
    expect(getSurfaceRadius(darkTheme)).toBe(darkTheme.radii.sq)
    const rounded = createTheme(darkTheme, { defaults: { surfaceRadius: 'md' } })
    expect(getSurfaceRadius(rounded)).toBe(darkTheme.radii.md)
    expect(getSurfaceRadius(rounded, 'lg')).toBe(darkTheme.radii.lg)
  })
})
