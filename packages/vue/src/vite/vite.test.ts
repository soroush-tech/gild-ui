// @vitest-environment node
import { resolveConfig } from 'vite'
import { describe, expect, it } from 'vitest'
import { gild } from './index'

describe('gild', () => {
  it("is the engine's compiler for Vue, and Gild UI bundled into what the compiler runs", () => {
    const [compiler, gildUi] = gild()
    expect(gild()).toHaveLength(2)
    expect(compiler.name).toBe('umber-style:vue')
    expect(gildUi.name).toBe('gild-ui:vue')
  })

  it.each(['serve', 'build'] as const)(
    'puts every package of Gild UI in ssr.noExternal of a %s',
    async (command) => {
      const [, gildUi] = gild()
      const config = await resolveConfig({ configFile: false, plugins: [gildUi] }, command)
      const [pattern] = [config.ssr.noExternal].flat()
      expect(pattern).toBeInstanceOf(RegExp)
      const isBundled = (name: string) => pattern instanceof RegExp && pattern.test(name)
      expect(['@gild-ui/vue', '@gild-ui/core', '@gild-ui/vue-markdown'].every(isBundled)).toBe(true)
      expect(['vue', '@umber-style/vue', 'gild-ui'].some(isBundled)).toBe(false)
    }
  )
})
