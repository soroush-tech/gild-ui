import { afterEach, describe, expect, it, vi } from 'vitest'
import { darkTheme } from './darkTheme'
import { lightTheme } from './lightTheme'
import { findMissingColors, warnAboutMissingColors } from './missingColors'

const { primary: _primary, ...withoutPrimary } = darkTheme.palette

describe('findMissingColors', () => {
  it('finds nothing in the shipped themes', () => {
    expect(findMissingColors(lightTheme)).toEqual([])
    expect(findMissingColors(darkTheme)).toEqual([])
  })

  it('names a missing colour, and a missing field of one', () => {
    const palette = { ...withoutPrimary, secondary: { main: '#000000', light: '#111111' } }
    expect(findMissingColors({ palette })).toEqual([
      'palette.primary',
      'palette.secondary.dark',
      'palette.secondary.contrastText',
    ])
  })

  it('names every colour of a theme with no palette', () => {
    expect(findMissingColors({})).toHaveLength(7)
  })
})

describe('warnAboutMissingColors', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
  })

  it('warns once for each theme that lacks a colour', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const theme = { name: 'brand', palette: withoutPrimary }
    warnAboutMissingColors(theme)
    warnAboutMissingColors(theme)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toBe(
      '[gild-ui] The theme "brand" has no palette.primary: components that use it show no colour there. Set every palette colour, with main, light, dark and contrastText, or build the theme on lightTheme or darkTheme.'
    )
    warnAboutMissingColors({ palette: {} })
    expect(warn.mock.calls[1][0]).toMatch(
      /^\[gild-ui\] The theme "" has no palette\.default, .* components that use them/
    )
  })

  it('says nothing for a complete theme, or in production', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    warnAboutMissingColors(darkTheme)
    vi.stubEnv('NODE_ENV', 'production')
    warnAboutMissingColors({ palette: {} })
    expect(warn).not.toHaveBeenCalled()
  })
})
