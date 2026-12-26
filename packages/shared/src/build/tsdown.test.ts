// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { entriesOf, platformBuild } from './tsdown'

let dir: string
let manifest: URL
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'tsdown-'))
  manifest = pathToFileURL(join(dir, 'package.json'))
  writeFileSync(
    manifest,
    JSON.stringify({
      exports: { '.': './src/index.ts', './Preview': './src/Preview/index.ts' },
    })
  )
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

describe('entriesOf', () => {
  it('names an entry after its export, and the root export index', () => {
    expect(entriesOf(manifest)).toEqual({
      index: './src/index.ts',
      Preview: './src/Preview/index.ts',
    })
  })
})

describe('platformBuild', () => {
  it('builds ESM and CommonJS with declarations, from a clean folder, with the shared sources in', () => {
    const build = platformBuild(manifest)
    expect(build).toEqual({
      entry: entriesOf(manifest),
      format: ['esm', 'cjs'],
      dts: true,
      clean: true,
      deps: { dts: { alwaysBundle: [/^@gild-ui\/shared/] } },
    })
    expect(build.deps.dts.alwaysBundle[0].test('@gild-ui/shared/styles/Button')).toBe(true)
  })
})
