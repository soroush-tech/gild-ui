// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'tsdown'
import { afterAll, describe, expect, it } from 'vitest'
import { baseTheme } from '@gild-ui/core/theme'
import manifest from '../package.json'

// The package is free of side effects but for `styleEngine`, the module that configures the engine
// (`sideEffects` of package.json lists its built files). This bundles, as an app's bundler does, an
// app that imports one entry of the built package and nothing else, with tree shaking, and loads
// the bundle: the engine must already be set up with the library's cache, base theme and token
// modes. `styled` is the entry that does not use a name of the engine, so only the side effect
// configures it.
const dist = join(process.cwd(), 'dist')
const work = join(process.cwd(), 'node_modules', '.sideEffects-test')

const app = {
  withTheme: `import { withTheme } from '${pathToFileURL(join(dist, 'withTheme.mjs')).href}'\nexport const used = withTheme`,
  useStyle: `import { useStyle } from '${pathToFileURL(join(dist, 'useStyle.mjs')).href}'\nexport const used = useStyle`,
  styled: `import { styled } from '${pathToFileURL(join(dist, 'styled.mjs')).href}'\nexport const used = styled`,
}

const bundle = async (name: string, source: string) => {
  const entry = join(work, `${name}.src.mjs`)
  writeFileSync(entry, `${source}\nexport { getEngine } from '@umber-style/react'\n`)
  await build({
    config: false,
    entry: { [name]: entry },
    outDir: work,
    format: 'esm',
    platform: 'node',
    dts: false,
    clean: false,
    logLevel: 'silent',
    treeshake: true,
    deps: { alwaysBundle: [/@umber-style/, /@gild-ui/, /@soroush\.tech/], neverBundle: ['react'] },
  })
  // A fresh process for each app: the engine's default style is one for the whole process.
  const script = `
    const { getEngine } = await import('${pathToFileURL(join(work, `${name}.mjs`)).href}')
    const engine = getEngine()
    console.log(JSON.stringify({
      key: engine.cache.key,
      theme: engine.givenTheme?.name,
      refs: engine.refs,
    }))`
  const { stdout, stderr } = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
    cwd: process.cwd(),
    encoding: 'utf8',
  })
  expect(stderr).toBe('')
  return JSON.parse(stdout) as {
    key: string
    theme: string
    refs: Record<string, Record<string, unknown>>
  }
}

describe('an app that imports one entry of the built package', () => {
  rmSync(work, { recursive: true, force: true })
  mkdirSync(work, { recursive: true })
  afterAll(() => rmSync(work, { recursive: true, force: true }))

  it('lists the built files of the engine module, and nothing else, as side effects', () => {
    expect(manifest.sideEffects).toEqual([
      './src/styleEngine.ts',
      './dist/styleEngine.mjs',
      './dist/styleEngine.cjs',
    ])
  })

  it.each(Object.entries(app))(
    'gets the engine configured from %s alone: one cache, the base theme and the token modes',
    async (name, source) => {
      const { key, theme, refs } = await bundle(name, source)
      expect(key).toBe('soroush')
      expect(theme).toBe(baseTheme.name)
      // A raw token is its real value; the rest are variables of the library's prefix.
      expect(refs.text.inherit).toBe('inherit')
      expect(refs.text.primary).toMatch(/^var\(--soroush-text-primary/)
      expect(JSON.stringify(refs.typography)).not.toContain('var(')
      expect(JSON.stringify(refs.sizes)).not.toContain('var(')
    },
    60_000
  )
})
