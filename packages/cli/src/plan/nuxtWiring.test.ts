// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { addNuxtModule, findNuxtBase, planNuxtApp, type NuxtApp } from './nuxtWiring'

const OPTIONS = `  gild: {
    setup: '~/theme/setup.ts',
    themeScript: { names: ['light', 'dark'], defaultTheme: 'dark' },
  },`

describe('findNuxtBase', () => {
  it("is app/ when the app has Nuxt's code folder, else its root", () => {
    expect(findNuxtBase(['nuxt.config.ts', 'app/app.vue'])).toBe('app/')
    expect(findNuxtBase(['nuxt.config.ts', 'app.vue'])).toBe('')
  })
})

describe('addNuxtModule', () => {
  it('adds the module and its options after the line that opens the config', () => {
    const source = 'export default defineNuxtConfig({\n\tssr: true\n})\n'
    expect(addNuxtModule(source, 'theme/setup.ts', 'dark')).toBe(
      `export default defineNuxtConfig({\n\tmodules: ['@gild-ui/nuxt'],\n${OPTIONS.replaceAll('  ', '\t')}\n\tssr: true\n})\n`
    )
    // A config whose last line opens it, and an empty one, take two spaces.
    expect(addNuxtModule('export default defineNuxtConfig({', 'theme/setup.ts', 'dark')).toBe(
      `export default defineNuxtConfig({\n  modules: ['@gild-ui/nuxt'],\n${OPTIONS}`
    )
    expect(addNuxtModule('export default defineNuxtConfig({\n})', 'theme/setup.ts', 'dark')).toBe(
      `export default defineNuxtConfig({\n  modules: ['@gild-ui/nuxt'],\n${OPTIONS}\n})`
    )
  })

  it('adds the module to the end of a list on one line, and the options after it', () => {
    const source =
      "export default defineNuxtConfig({\n  modules: ['@pinia/nuxt'],\n  ssr: true,\n})\n"
    expect(addNuxtModule(source, 'theme/setup.ts', 'dark')).toBe(
      `export default defineNuxtConfig({\n  modules: ['@pinia/nuxt', '@gild-ui/nuxt'],\n${OPTIONS}\n  ssr: true,\n})\n`
    )
    const empty = 'export default defineNuxtConfig({\n  modules: []\n})\n'
    expect(addNuxtModule(empty, 'theme/setup.ts', 'dark')).toBe(
      `export default defineNuxtConfig({\n  modules: ['@gild-ui/nuxt'],\n${OPTIONS}\n})\n`
    )
  })

  it.each([
    ['no defineNuxtConfig({ line', 'export default {}\n'],
    ['two', 'export default defineNuxtConfig({\n})\nexport default defineNuxtConfig({\n})\n'],
    ['a gild key', 'export default defineNuxtConfig({\n  gild: {},\n})\n'],
    [
      'modules on lines of their own',
      "export default defineNuxtConfig({\n  modules: [\n    'a',\n  ],\n})\n",
    ],
    [
      'two lists of modules',
      'export default defineNuxtConfig({\n  modules: [],\n  modules: [],\n})\n',
    ],
  ])('leaves a config with %s', (_shape, source) => {
    expect(addNuxtModule(source, 'theme/setup.ts', 'dark')).toBeUndefined()
  })
})

describe('planNuxtApp', () => {
  const CONFIG = 'export default defineNuxtConfig({\n})\n'
  const APP = '<template>\n  <NuxtPage />\n</template>\n'
  const createApp = (files: Record<string, string>): NuxtApp => ({
    files: Object.keys(files),
    readFile: (path) => files[path],
    isTypeScript: true,
    scheme: 'light',
  })

  it('edits the config and app.vue in their standard shape', () => {
    const wiring = planNuxtApp(
      createApp({ 'nuxt.config.ts': CONFIG, 'app/app.vue': APP }),
      'app/',
      'app/theme/setup.ts'
    )
    expect(wiring.manual).toEqual([])
    expect(wiring.edits.map((edit) => edit.path)).toEqual(['nuxt.config.ts', 'app/app.vue'])
    expect(wiring.edits[0].after).toContain("setup: '~/theme/setup.ts',")
    expect(wiring.edits[1].after).toBe(
      '<script setup lang="ts">\nimport Providers from \'./theme/Providers.vue\'\n</script>\n\n<template>\n  <Providers>\n    <NuxtPage />\n  </Providers>\n</template>\n'
    )
  })

  it('changes nothing in a config and an app.vue that are set up', () => {
    const wiring = planNuxtApp(
      createApp({
        'nuxt.config.mjs': "export default defineNuxtConfig({ modules: ['@gild-ui/nuxt'] })\n",
        'app.vue': "<script setup>\nimport Providers from './theme/Providers.vue'\n</script>\n",
      }),
      '',
      'theme/setup.js'
    )
    expect(wiring).toEqual({ edits: [], manual: [] })
  })

  it('prints the lines to add for no config, no app.vue, and files of another shape', () => {
    const missing = planNuxtApp(createApp({}), 'app/', 'app/theme/setup.ts')
    expect(missing.edits).toEqual([])
    expect(missing.manual).toEqual([
      expect.stringContaining("init found no nuxt.config. Add Gild UI's module"),
      expect.stringContaining('init found no app/app.vue.'),
    ])
    const other = planNuxtApp(
      createApp({ 'nuxt.config.ts': 'export default {}\n', 'app/app.vue': '<div />\n' }),
      'app/',
      'app/theme/setup.ts'
    )
    expect(other.edits).toEqual([])
    expect(other.manual).toEqual([
      expect.stringContaining('nuxt.config.ts is not the standard shape'),
      expect.stringContaining('app/app.vue is not the standard shape'),
    ])
  })

  it('names no setup module in the lines of the config when the app has its own', () => {
    const wiring = planNuxtApp(createApp({ 'nuxt.config.ts': CONFIG }), 'app/', undefined)
    expect(wiring.manual[0]).toContain("gild: { setup: '~/<that module>' }")
    expect(wiring.edits).toEqual([])
  })
})
