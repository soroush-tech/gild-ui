// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { addAppEntrypoint, planAstroVue, type AstroVueApp } from './astroVueWiring'

const CONFIG =
  "import vue from '@astrojs/vue'\nexport default defineConfig({ integrations: [vue()] })\n"
const PATHS = { pluginsPath: 'src/theme/plugins.ts' }

/** An Astro app of Vue parts, with `files` by path and content. */
function createApp(files: Record<string, string> = {}, isTypeScript = true): AstroVueApp {
  return { files: Object.keys(files), readFile: (path) => files[path], isTypeScript }
}

describe('addAppEntrypoint', () => {
  it("names the app's entry in its one vue(), and leaves a config that names one, or any other shape", () => {
    expect(addAppEntrypoint(CONFIG)).toContain("vue({ appEntrypoint: '/src/vueApp' })")
    const named = "vue({ appEntrypoint: '/src/mine' })"
    expect(addAppEntrypoint(named)).toBe(named)
    expect(addAppEntrypoint('vue({ jsx: true })')).toBeUndefined()
    expect(addAppEntrypoint('export default {}')).toBeUndefined()
  })
})

describe('planAstroVue', () => {
  it("writes the app's entry of Vue and the middleware, and names the entry in the config", () => {
    const config = { path: 'astro.config.mjs', source: CONFIG }
    const { creates, edits, manual } = planAstroVue(createApp(), config, PATHS)
    expect(creates.map(({ path }) => path)).toEqual(['src/vueApp.ts', 'src/middleware.ts'])
    expect(creates[0].content).toContain("import type { App } from 'vue'")
    expect(creates[0].content).toContain("import { installPlugins } from './theme/plugins'")
    expect(edits).toEqual([
      { path: 'astro.config.mjs', before: CONFIG, after: expect.stringContaining('appEntrypoint') },
    ])
    expect(manual).toEqual([])
    const js = planAstroVue(createApp({}, false), config, PATHS)
    expect(js.creates.map(({ path }) => path)).toEqual(['src/vueApp.js', 'src/middleware.js'])
    expect(js.creates[0].content).toContain('export default function installAppPlugins(app) {')
  })

  it("keeps the app's own files, and prints the lines for a config it cannot edit or find", () => {
    const files = {
      'src/vueApp.ts': 'export default () => {}\n',
      'src/middleware.ts': 'export const onRequest = () => {}\n',
    }
    const config = { path: 'astro.config.mjs', source: 'vue({ jsx: true })' }
    const { creates, manual } = planAstroVue(createApp(files), config, PATHS)
    expect(creates).toEqual([])
    expect(manual[0]).toContain(
      'astro.config.mjs is not the standard shape (one vue() with no options)'
    )
    expect(manual[1]).toContain("src/middleware.ts is the app's own")
    expect(planAstroVue(createApp(files), undefined, PATHS).manual[0]).toContain(
      'init found no astro.config'
    )
    // Set up already: nothing to do.
    const done = { ...files, 'src/middleware.ts': 'extractPageStyles\n' }
    const named = { path: 'astro.config.mjs', source: "vue({ appEntrypoint: '/src/vueApp' })" }
    expect(planAstroVue(createApp(done), named, PATHS)).toEqual({
      creates: [],
      edits: [],
      manual: [],
    })
  })
})
