import { afterEach, describe, expect, it, vi } from 'vitest'
import { darkTheme } from './darkTheme'
import { createTheme } from './createTheme'
import { defineThemes } from './defineThemes'

const brand = { main: '#0a7a5a', light: '#3d9b80', dark: '#075640', contrastText: '#ffffff' }

describe('defineThemes', () => {
  const light = createTheme(darkTheme, { palette: { brand } })
  const dark = createTheme(darkTheme, { palette: { brand } })
  const components = { Button: { defaultProps: { shape: 'pill' } } }
  const themes = defineThemes({ light, dark }, components)

  it('gives every theme the one components object', () => {
    expect(themes.light.components).toBe(components)
    expect(themes.dark.components).toBe(components)
    expect(Object.keys(themes)).toEqual(['light', 'dark'])
  })

  it('returns new objects and changes none of its arguments', () => {
    expect(themes.light).not.toBe(light)
    expect(themes.light.palette).toBe(light.palette)
    expect(Reflect.get(light, 'components')).toEqual({})
    expect(components).toEqual({ Button: { defaultProps: { shape: 'pill' } } })
  })

  it('keeps the modes of the themes: $modes is plain data and not a token', () => {
    const modes = Reflect.get(darkTheme, '$modes')
    expect(Reflect.get(themes.light, '$modes')).toEqual(modes)
    expect(modes).toMatchObject({ breakpoints: 'asIs', components: 'asIs' })
    // A theme with a $modes of its own is checked against the base like any other.
    const own = { ...light, $modes: { ...modes, 'palette.brand': 'asIs' } }
    expect(Reflect.get(defineThemes({ light, own }).own, '$modes')).toHaveProperty(
      ['palette.brand'],
      'asIs'
    )
  })

  it('replaces the components a theme had', () => {
    const had = { ...light, components: { Tabs: {} } }
    expect(defineThemes({ had }, components).had.components).toBe(components)
  })

  it('takes no components: every theme gets an empty one, and the types still check the themes', () => {
    const defined = defineThemes({ light, dark })
    expect(defined.light.components).toEqual({})
    expect(defined.dark.components).toEqual({})
    // @ts-expect-error -- dark lacks the palette.brand that light has
    expect(defineThemes({ light, dark: createTheme(darkTheme, {}) })).toHaveProperty('light')
  })

  it('types: the themes must share every key, and the message names the theme and the key', () => {
    // @ts-expect-error -- dark lacks the palette.brand that light has
    expect(defineThemes({ light, dark: createTheme(darkTheme, {}) }, {})).toHaveProperty('light')
    // @ts-expect-error -- light has a palette.brand that dark lacks
    expect(defineThemes({ dark: createTheme(darkTheme, {}), light }, {})).toHaveProperty('dark')
    // @ts-expect-error -- components are not a createTheme override
    expect(createTheme(darkTheme, { components: {} })).toHaveProperty('palette')
  })
})

describe('defineThemes, raw tokens', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  afterEach(() => {
    warn.mockClear()
    vi.unstubAllEnvs()
  })
  const light = createTheme(darkTheme, { palette: { brand } })
  const raw = () => warn.mock.calls.map(([message]) => String(message))

  it('says nothing for themes that differ in colours only', () => {
    const dark = createTheme(darkTheme, { palette: { brand: { ...brand, main: '#000000' } } })
    defineThemes({ light, dark })
    expect(raw()).toEqual([])
  })

  it('warns once, naming the theme, the first theme and the first raw path that differs', () => {
    const dark = createTheme(darkTheme, {
      palette: { brand },
      typography: { h1: { fontSize: 1 } },
    })
    defineThemes({ light, dark })
    expect(raw()).toEqual([
      expect.stringContaining('Theme "dark" and "light" differ at typography.h1.fontSize: '),
    ])
  })

  it('sees a difference in defaults', () => {
    const dark = createTheme(darkTheme, { palette: { brand }, defaults: { surfaceRadius: 'lg' } })
    defineThemes({ light, dark })
    expect(raw()[0]).toContain('Theme "dark" and "light" differ at defaults')
    expect(raw()[0]).toContain('the serverTheme you pass to configure')
  })

  it('reads the raw paths from the $modes of the first theme, and sees none in a theme with no modes', () => {
    const plain = { ...light }
    Reflect.deleteProperty(plain, '$modes')
    const dark = createTheme(darkTheme, { palette: { brand }, typography: { h1: { fontSize: 1 } } })
    defineThemes({ plain, dark })
    expect(raw()).toEqual([])
    const own = { ...dark, $modes: { 'typography.h1': 'asIs', 'nothing.here': 'raw' } }
    defineThemes({ light: own, dark: createTheme(darkTheme, { palette: { brand } }) })
    expect(raw()[0]).toContain('differ at typography.h1')
    const empty = { ...dark, $modes: 'none' }
    defineThemes({ empty, light })
    expect(raw()).toHaveLength(1)
  })

  it('has nothing to compare when there are no themes', () => {
    expect(defineThemes({})).toEqual({})
    expect(raw()).toEqual([])
  })

  it('says nothing in production', () => {
    vi.stubEnv('NODE_ENV', 'production')
    const dark = createTheme(darkTheme, { palette: { brand }, typography: { h1: { fontSize: 1 } } })
    defineThemes({ light, dark })
    expect(raw()).toEqual([])
  })
})
