import { resolveConfig } from 'vite'
import { describe, expect, it } from 'vitest'
import { gild } from './index'

describe('gild', () => {
  it("is the engine's compiler for React alone", () => {
    const plugins = gild()
    expect(plugins).toHaveLength(1)
    expect(plugins[0].name).toBe('umber-style:react')
  })

  it.each(['serve', 'build'] as const)(
    'leaves ssr.noExternal of a %s to the app',
    async (command) => {
      const config = await resolveConfig({ configFile: false, plugins: gild() }, command)
      expect([config.ssr.noExternal].flat().filter(Boolean)).toEqual([])
    }
  )
})
