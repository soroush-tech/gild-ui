import { describe, it, expect } from 'vitest'
import { baseTheme } from './baseTheme'
import { darkTheme } from './darkTheme'
import { createTheme, type ThemeOverride } from './createTheme'
import { lightTheme } from './lightTheme'

describe('createTheme', () => {
  it('merges a sparse nested patch and keeps sibling fields', () => {
    const theme = createTheme(darkTheme, { palette: { primary: { main: '#123456' } } })
    expect(theme.palette.primary.main).toBe('#123456')
    expect(theme.palette.primary.contrastText).toBe(darkTheme.palette.primary.contrastText)
    expect(theme.palette.error).toEqual(darkTheme.palette.error)
  })

  it('keeps the $modes of the base, and the modes of what the overrides add', () => {
    const theme = createTheme(darkTheme, { palette: { primary: { main: '#123456' } } })
    expect(Reflect.get(theme, '$modes')).toBe(Reflect.get(darkTheme, '$modes'))
    expect(Reflect.get(theme, '$modes')).toMatchObject({ breakpoints: 'asIs', layout: 'asIs' })
    const wide = createTheme(darkTheme, { breakpoints: { sm: '700px' } })
    expect(Reflect.get(wide, '$modes')).toMatchObject({ breakpoints: 'asIs' })
    expect(wide.breakpoints.up('sm')).toContain('700px')
  })

  it('replaces scalar values', () => {
    const theme = createTheme(darkTheme, { blur: '4px', name: 'custom' })
    expect(theme.blur).toBe('4px')
    expect(theme.name).toBe('custom')
  })

  it('replaces arrays wholesale instead of merging them', () => {
    const shadows = ['none']
    const theme = createTheme(darkTheme, { shadows })
    expect(theme.shadows).toEqual(['none'])
    expect(theme.shadows).toHaveLength(1)
  })

  it('replaces function values wholesale', () => {
    const spacing = (n: number) => `${4 * n}px`
    const theme = createTheme(darkTheme, { spacing } as ThemeOverride)
    expect((theme as typeof darkTheme & { spacing: typeof spacing }).spacing).toBe(spacing)
  })

  it('ignores undefined override values', () => {
    const theme = createTheme(darkTheme, { blur: undefined, palette: { primary: undefined } })
    expect(theme.blur).toBe(darkTheme.blur)
    expect(theme.palette.primary).toEqual(darkTheme.palette.primary)
  })

  it('does not mutate the base or the overrides', () => {
    const overrides = { palette: { primary: { main: '#123456' } } }
    createTheme(darkTheme, overrides)
    expect(darkTheme.palette.primary.main).not.toBe('#123456')
    expect(overrides).toEqual({ palette: { primary: { main: '#123456' } } })
  })

  it('keeps referential identity of untouched branches', () => {
    const theme = createTheme(darkTheme, { palette: { primary: { main: '#123456' } } })
    expect(theme.background).toBe(darkTheme.background)
    expect(theme.typography).toBe(darkTheme.typography)
  })

  it('adds keys that do not exist on the base', () => {
    const theme = createTheme(darkTheme, {
      background: { tertiary: '#0f0f0f' },
    } as ThemeOverride)
    expect((theme.background as Record<string, string>).tertiary).toBe('#0f0f0f')
    expect(theme.background.primary).toBe(darkTheme.background.primary)
  })

  it('rebuilds the breakpoint helpers from the merged sizes', () => {
    const theme = createTheme(darkTheme, { breakpoints: { md: '900px' } })
    expect(theme.breakpoints.up('md')).toBe('@media (width >= 900px)')
    expect(theme.breakpoints.only('sm')).toBe('@media (600px <= width < 900px)')
    expect(Object.keys(theme.breakpoints)).toEqual(['xs', 'sm', 'md', 'lg', 'xl'])
  })

  it('keeps the base helpers when the breakpoints are untouched', () => {
    expect(createTheme(darkTheme, { name: 'x' }).breakpoints).toBe(darkTheme.breakpoints)
  })

  it('builds a theme on baseTheme from every color group, keeping its structure', () => {
    const colors = lightTheme
    const theme = createTheme(baseTheme, {
      colorScheme: colors.colorScheme,
      palette: colors.palette,
      background: colors.background,
      text: colors.text,
      border: colors.border,
      skeleton: colors.skeleton,
      selectionControl: colors.selectionControl,
      shadow: colors.shadow,
      shadows: colors.shadows,
      logoFilter: colors.logoFilter,
      portraitBlend: colors.portraitBlend,
    })
    expect(theme).toEqual({ ...lightTheme, name: baseTheme.name })
    expect(theme.space).toBe(baseTheme.space)
  })
})
