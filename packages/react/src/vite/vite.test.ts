// @vitest-environment node
import { resolveConfig } from 'vite'
import { describe, expect, it } from 'vitest'
import { gild } from './index'

describe('gild', () => {
  it("is the engine's compiler for React, and Gild UI bundled into what the compiler runs", () => {
    const [compiler, gildUi] = gild()
    expect(gild()).toHaveLength(2)
    expect(compiler.name).toBe('umber-style:react')
    expect(gildUi.name).toBe('gild-ui:react')
  })

  it.each(['serve', 'build'] as const)(
    'puts every package of Gild UI in ssr.noExternal of a %s',
    async (command) => {
      const [, gildUi] = gild()
      const config = await resolveConfig({ configFile: false, plugins: [gildUi] }, command)
      const [pattern] = [config.ssr.noExternal].flat()
      expect(pattern).toBeInstanceOf(RegExp)
      const isBundled = (name: string) => pattern instanceof RegExp && pattern.test(name)
      expect(['@gild-ui/react', '@gild-ui/core', '@gild-ui/react-markdown'].every(isBundled)).toBe(
        true
      )
      expect(['react', '@umber-style/react', 'gild-ui'].some(isBundled)).toBe(false)
    }
  )
})
