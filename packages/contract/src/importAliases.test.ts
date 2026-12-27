import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { importAliasChanges, importsEntry, pathsOf, withPathAliases } from './importAliases'

const SRC = {
  types: ['./src/*.ts', './src/*.tsx', './src/*/index.ts', './src/*/index.tsx'],
  default: './src/*',
}
const CONTRACT = {
  types: [
    './../contract/src/*.ts',
    './../contract/src/*.tsx',
    './../contract/src/*/index.ts',
    './../contract/src/*/index.tsx',
  ],
  default: './../contract/src/*',
}

describe('pathsOf', () => {
  it('reads the paths of a tsconfig.json with comments, keeping a string that looks like one', () => {
    const text = [
      '{',
      '  // The aliases.',
      '  "compilerOptions": { /* checker */ "paths": { "#a/*": ["../a//src/*"] } }',
      '}',
    ].join('\n')
    expect(pathsOf(text)).toEqual({ '#a/*': ['../a//src/*'] })
  })

  it('names none without compilerOptions or their paths', () => {
    expect(pathsOf('{}')).toEqual({})
    expect(pathsOf('{ "compilerOptions": {} }')).toEqual({})
  })
})

describe('importsEntry', () => {
  it('writes a pattern in the form of #src/*, its target starting with ./', () => {
    expect(importsEntry('#contract/*', ['../contract/src/*'])).toEqual(CONTRACT)
    expect(importsEntry('#own/*', ['./src/*'])).toEqual(SRC)
  })

  it('lists each target of a pattern for tsc, and the first for the bundlers', () => {
    expect(importsEntry('#a/*', ['../a/*', '../b/*'])).toEqual({
      types: [
        './../a/*.ts',
        './../a/*.tsx',
        './../a/*/index.ts',
        './../a/*/index.tsx',
        './../b/*.ts',
        './../b/*.tsx',
        './../b/*/index.ts',
        './../b/*/index.tsx',
      ],
      default: './../a/*',
    })
  })

  it('maps an exact name to its file', () => {
    expect(importsEntry('#theme-components', ['./src/theme/components.ts'])).toBe(
      './src/theme/components.ts'
    )
    expect(importsEntry('#overrides', ['../native/src/overrides.ts'])).toBe(
      './../native/src/overrides.ts'
    )
  })
})

describe('withPathAliases', () => {
  it('adds the # aliases of paths after the entries of the package, leaving the other paths out', () => {
    expect(
      withPathAliases(
        { '#src/*': SRC, '#overrides': './src/overrides.ts' },
        { '#contract/*': ['../contract/src/*'], '@gild-ui/shared/*': ['../shared/src/*'] }
      )
    ).toEqual({ '#src/*': SRC, '#overrides': './src/overrides.ts', '#contract/*': CONTRACT })
  })

  it('rewrites a misstated alias in its place, leaving the entries of the package', () => {
    const result = withPathAliases(
      { '#contract/*': './../contract/src/*', '#src/*': SRC, '#repo/*': './../../*' },
      { '#contract/*': ['../contract/src/*'] }
    )
    expect(result).toEqual({ '#contract/*': CONTRACT, '#src/*': SRC, '#repo/*': './../../*' })
    expect(Object.keys(result)).toEqual(['#contract/*', '#src/*', '#repo/*'])
  })
})

describe('importAliasChanges', () => {
  let root: string
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
  const json = (value: object) => `${JSON.stringify(value, null, 2)}\n`

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'import-aliases-'))
  })
  afterEach(() => rmSync(root, { recursive: true, force: true }))

  it('names each package.json with imports whose paths aliases are missing, with its new text', () => {
    const paths = { compilerOptions: { paths: { '#contract/*': ['../contract/src/*'] } } }
    write('packages/vue/package.json', json({ name: 'vue', imports: { '#src/*': SRC }, x: 1 }))
    write('packages/vue/tsconfig.json', json(paths))
    write(
      'packages/done/package.json',
      json({ imports: { '#src/*': SRC, '#contract/*': CONTRACT } })
    )
    write('packages/done/tsconfig.json', json(paths))
    write('packages/plain/package.json', json({ name: 'plain' }))
    write('packages/plain/tsconfig.json', json(paths))
    write('packages/no-tsconfig/package.json', json({ imports: { '#src/*': SRC } }))
    write('packages/no-manifest/tsconfig.json', json(paths))
    write('packages/file.md', '')
    write('apps/docs/package.json', json({ imports: {} }))
    write('apps/docs/tsconfig.json', json({ compilerOptions: { paths: { '#a': ['./a.ts'] } } }))

    const changes = importAliasChanges(root)
    expect(changes.map(({ file }) => file)).toEqual([
      join(root, 'packages/vue/package.json'),
      join(root, 'apps/docs/package.json'),
    ])
    expect(JSON.parse(changes[0].after)).toEqual({
      name: 'vue',
      imports: { '#src/*': SRC, '#contract/*': CONTRACT },
      x: 1,
    })
    expect(changes[1].after).toBe(json({ imports: { '#a': './a.ts' } }))
    expect(changes[0].before).toBe(json({ name: 'vue', imports: { '#src/*': SRC }, x: 1 }))
  })

  it('reads a root without packages/ or apps/', () => {
    expect(importAliasChanges(root)).toEqual([])
  })
})
