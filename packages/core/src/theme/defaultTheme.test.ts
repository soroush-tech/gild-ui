import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// The registry is module state: each test gets a fresh module graph.
const load = async () => {
  vi.resetModules()
  const { baseTheme } = await import('./baseTheme')
  const { createTheme } = await import('./createTheme')
  const { defineThemes } = await import('./defineThemes')
  const { getDefaultTheme, onDefaultTheme } = await import('./defaultTheme')
  const light = createTheme(baseTheme, { name: 'light' })
  const dark = createTheme(baseTheme, { name: 'dark' })
  return { light, dark, defineThemes, getDefaultTheme, onDefaultTheme }
}

describe('the default theme', () => {
  let warn: ReturnType<typeof vi.spyOn>
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    warn.mockRestore()
    vi.unstubAllEnvs()
  })

  it('is none until defineThemes runs', async () => {
    const { getDefaultTheme } = await load()
    expect(getDefaultTheme()).toBeUndefined()
  })

  it('is the first theme, defined, when no default is named', async () => {
    const { light, dark, defineThemes, getDefaultTheme } = await load()
    const themes = defineThemes({ light, dark }, { Button: {} })
    expect(getDefaultTheme()).toBe(themes.light)
    expect(themes.light.components).toEqual({ Button: {} })
  })

  it('is the theme options.default names', async () => {
    const { light, dark, defineThemes, getDefaultTheme } = await load()
    const themes = defineThemes({ light, dark }, {}, { default: 'dark' })
    expect(getDefaultTheme()).toBe(themes.dark)
  })

  it('types: options.default names a key of the themes', async () => {
    const { light, dark, defineThemes } = await load()
    // @ts-expect-error -- there is no theme "sepia"
    expect(defineThemes({ light, dark }, {}, { default: 'sepia' })).toHaveProperty('light')
  })

  it('is none for no themes', async () => {
    const { defineThemes, getDefaultTheme } = await load()
    expect(defineThemes({})).toEqual({})
    expect(getDefaultTheme()).toBeUndefined()
  })

  it('tells a listener at once when one is recorded, and on each later call', async () => {
    const { light, dark, defineThemes, onDefaultTheme } = await load()
    const first = defineThemes({ light })
    const listener = vi.fn()
    const stop = onDefaultTheme(listener)
    expect(listener).toHaveBeenCalledExactlyOnceWith(first.light)
    const second = defineThemes({ dark })
    expect(listener).toHaveBeenLastCalledWith(second.dark)
    stop()
    defineThemes({ light })
    expect(listener).toHaveBeenCalledTimes(2)
  })

  it('tells a listener nothing at once when none is recorded, then tells it', async () => {
    const { light, defineThemes, onDefaultTheme } = await load()
    const listener = vi.fn()
    onDefaultTheme(listener)
    expect(listener).not.toHaveBeenCalled()
    const themes = defineThemes({ light })
    expect(listener).toHaveBeenCalledExactlyOnceWith(themes.light)
  })

  it('warns in development when another default theme is defined; the last one wins', async () => {
    const { light, dark, defineThemes, getDefaultTheme } = await load()
    defineThemes({ light })
    defineThemes({ light })
    expect(warn).not.toHaveBeenCalled()
    const themes = defineThemes({ dark })
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      '[soroush] defineThemes was called again with another default theme; the last one is the base theme of server components.'
    )
    expect(getDefaultTheme()).toBe(themes.dark)
  })

  it('does not warn in production', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    const { light, dark, defineThemes } = await load()
    defineThemes({ light })
    defineThemes({ dark })
    expect(warn).not.toHaveBeenCalled()
  })
})
