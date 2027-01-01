// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { planVikeVueRenderer, wrapVueLayout, type VikeVueApp } from './vikeVueWiring'

const CONFIG = "import vikeVue from 'vike-vue/config'\nexport default { extends: [vikeVue] }\n"
const PATHS = { providersPath: 'theme/Providers.vue', pluginsPath: 'theme/plugins.ts' }

/** A Vike app of vike-vue with `files`, by path and content, its +config at pages/. */
function createApp(files: Record<string, string> = {}, isTypeScript = true): VikeVueApp {
  const all: Record<string, string> = { 'pages/+config.ts': CONFIG, ...files }
  return {
    files: Object.keys(all),
    readFile: (path) => all[path],
    isTypeScript,
    scheme: 'light',
  }
}

describe('wrapVueLayout', () => {
  const LAYOUT = `<!-- https://vike.dev/Layout -->

<template>
  <div class="layout">
    <slot />

  </div>
</template>

<script lang="ts" setup>
import Content from "../components/Content.vue";
</script>
`

  it('wraps what the template renders in <Providers>, and imports them in the style of the script', () => {
    expect(wrapVueLayout(LAYOUT, '../theme/Providers.vue', true))
      .toBe(`<!-- https://vike.dev/Layout -->

<template>
  <Providers>
    <div class="layout">
      <slot />

    </div>
  </Providers>
</template>

<script lang="ts" setup>
import Content from "../components/Content.vue";
import Providers from "../theme/Providers.vue";
</script>
`)
  })

  it('adds a <script setup> to a layout with no script, in TypeScript or not', () => {
    const plain = '<template>\n  <slot />\n</template>\n'
    expect(wrapVueLayout(plain, './P.vue', true)).toBe(
      '<script setup lang="ts">\nimport Providers from \'./P.vue\'\n</script>\n\n<template>\n  <Providers>\n    <slot />\n  </Providers>\n</template>\n'
    )
    expect(wrapVueLayout(plain, './P.vue', false)).toMatch(/^<script setup>\n/)
  })

  it('leaves any other shape as it is', () => {
    // Two templates at the start of a line, none, or a close before the open.
    expect(
      wrapVueLayout('<template>\n</template>\n<template>\n</template>', 'p', true)
    ).toBeUndefined()
    expect(wrapVueLayout('<div />', 'p', true)).toBeUndefined()
    expect(wrapVueLayout('</template>\n<template>', 'p', true)).toBeUndefined()
    // A script that is not setup, two setups, or one never closed.
    const template = '<template>\n  <slot />\n</template>\n'
    expect(
      wrapVueLayout(`${template}<script>\nexport default {}\n</script>`, 'p', true)
    ).toBeUndefined()
    const setup = '<script setup>\n</script>\n'
    expect(wrapVueLayout(`${template}${setup}${setup}`, 'p', true)).toBeUndefined()
    expect(wrapVueLayout(`${template}<script setup>\nimport a from 'a'`, 'p', true)).toBeUndefined()
  })
})

describe('planVikeVueRenderer', () => {
  it('writes +Layout.vue, +headHtmlEnd and +onCreateApp next to the shallowest +config of vike-vue', () => {
    const configs = { 'pages/admin/+config.ts': CONFIG, 'renderer/+config.ts': CONFIG }
    const { creates, edits, manual } = planVikeVueRenderer(createApp(configs), PATHS)
    expect(creates.map(({ path }) => path)).toEqual([
      'pages/+Layout.vue',
      'pages/+headHtmlEnd.ts',
      'pages/+onCreateApp.ts',
    ])
    expect(creates[0].content).toContain("import Providers from '../theme/Providers.vue'")
    expect(creates[1].content).toContain(
      'export default function headHtmlEnd(pageContext: PageContextServer): string {'
    )
    expect(creates[1].content).toContain("defaultTheme: 'light'")
    expect(creates[1].content).toContain('{ context: pageContext.ssrContext }')
    expect(creates[2].content).toContain("import { installPlugins } from '../theme/plugins'")
    expect(creates[2].content).toContain('export function onCreateApp(pageContext: PageContext) {')
    expect(edits).toEqual([])
    expect(manual).toEqual([])
  })

  it('writes JavaScript in an app of JavaScript, next to a +config at its root', () => {
    const app = createApp({}, false)
    const files = { '+config.js': CONFIG }
    const { creates } = planVikeVueRenderer(
      { ...app, files: Object.keys(files), readFile: (path) => files[path as '+config.js'] },
      PATHS
    )
    expect(creates.map(({ path }) => path)).toEqual([
      '+Layout.vue',
      '+headHtmlEnd.js',
      '+onCreateApp.js',
    ])
    expect(creates[0].content).toContain('<script setup>\n')
    expect(creates[1].content).toContain('export default function headHtmlEnd(pageContext) {')
    expect(creates[2].content).not.toContain('PageContext')
  })

  it("edits the app's +Layout.vue in its standard shape, and takes one that imports the providers as set up", () => {
    const layout = '<template>\n  <slot />\n</template>\n'
    const { edits } = planVikeVueRenderer(createApp({ 'pages/+Layout.vue': layout }), PATHS)
    expect(edits).toEqual([
      {
        path: 'pages/+Layout.vue',
        before: layout,
        after: expect.stringContaining('  <Providers>\n    <slot />\n  </Providers>'),
      },
    ])
    const done = "<script setup>\nimport Providers from '../theme/Providers.vue'\n</script>\n"
    const again = planVikeVueRenderer(createApp({ 'pages/+Layout.vue': done }), PATHS)
    expect(again.edits).toEqual([])
    expect(again.manual).toEqual([])
  })

  it("prints the lines for the app's own files it cannot edit, and a note on streaming", () => {
    const { creates, manual } = planVikeVueRenderer(
      createApp({
        'pages/+Layout.vue': '<template><slot /></template>\n',
        'pages/+headHtmlEnd.ts': 'export default () => ""\n',
        'pages/+onCreateApp.ts': 'export function onCreateApp() {}\n',
        'pages/+stream.ts': 'export default true\n',
      }),
      PATHS
    )
    expect(creates).toEqual([])
    expect(manual).toHaveLength(4)
    expect(manual[0]).toContain('pages/+Layout.vue is not the standard shape')
    expect(manual[1]).toContain("pages/+headHtmlEnd.ts is the app's own")
    expect(manual[1]).toContain('extractPageStyles(getStyleCache()')
    expect(manual[2]).toContain("pages/+onCreateApp.ts is the app's own")
    expect(manual[2]).toContain("import { installPlugins } from '../theme/plugins'")
    expect(manual[3]).toContain('This app streams its pages')
    // Its own hooks, set up already, need nothing; a stream in a +config is a stream too.
    const setUp = planVikeVueRenderer(
      createApp({
        'pages/+config.ts': `${CONFIG}export const stream = { stream: true }\n`,
        'pages/+headHtmlEnd.ts': 'extractPageStyles\n',
        'pages/+onCreateApp.ts': "import { installPlugins } from '../theme/plugins'\n",
        'pages/+Layout.vue': "import Providers from '../theme/Providers.vue'\n",
      }),
      PATHS
    )
    expect(setUp.manual).toEqual([expect.stringContaining('This app streams its pages')])
  })

  it('writes no renderer with no +config of vike-vue, and prints its three files', () => {
    const { creates, manual } = planVikeVueRenderer(
      createApp({ 'pages/+config.ts': 'export default {}\n' }),
      PATHS
    )
    expect(creates).toEqual([])
    expect(manual).toEqual([
      expect.stringContaining('init found no +config that extends vike-vue/config'),
    ])
    expect(manual[0]).toContain('+headHtmlEnd.ts:')
    expect(manual[0]).toContain('and +onCreateApp.ts:')
  })
})
