import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { ensureBuilt, isStale } from './build'

const root = mkdtempSync(join(tmpdir(), 'contract-build-'))
afterAll(() => rmSync(root, { recursive: true, force: true }))

const at = (file: string, seconds: number) => utimesSync(file, seconds, seconds)

/** A package whose manifest and sources date from `source`, and whose newest output dates from `output`. */
const pkg = (name: string, source: number, output?: number) => {
  const dir = join(root, name)
  mkdirSync(join(dir, 'src', 'nested'), { recursive: true })
  writeFileSync(join(dir, 'package.json'), '{}')
  writeFileSync(join(dir, 'src', 'nested', 'a.ts'), '')
  at(join(dir, 'package.json'), source)
  at(join(dir, 'src', 'nested', 'a.ts'), source)
  if (output !== undefined) {
    mkdirSync(join(dir, 'dist', 'sub'), { recursive: true })
    writeFileSync(join(dir, 'dist', 'index.mjs'), '')
    writeFileSync(join(dir, 'dist', 'sub', 'later.mjs'), '')
    at(join(dir, 'dist', 'index.mjs'), output)
    at(join(dir, 'dist', 'sub', 'later.mjs'), output + 1000)
  }
  return dir
}

describe('isStale', () => {
  it('is stale with no build, with sources newer than the output, and fresh otherwise', () => {
    expect(isStale(pkg('unbuilt', 100))).toBe(true)
    expect(isStale(pkg('old-output', 200, 100))).toBe(true)
    expect(isStale(pkg('fresh', 100, 200))).toBe(false)
  })
})

describe('isStale, with a build for each platform', () => {
  it('reads the files of its folders when dist has none of its own', () => {
    const dir = pkg('platforms', 200)
    mkdirSync(join(dir, 'dist', 'web'), { recursive: true })
    writeFileSync(join(dir, 'dist', 'web', 'index.mjs'), '')
    at(join(dir, 'dist', 'web', 'index.mjs'), 100)
    expect(isStale(dir)).toBe(true)
    at(join(dir, 'dist', 'web', 'index.mjs'), 300)
    expect(isStale(dir)).toBe(false)
  })
})

describe('isStale, with the shared sources beside it', () => {
  it('is stale when the sources of @gild-ui/shared are newer than the output', () => {
    const workspace = mkdtempSync(join(tmpdir(), 'contract-shared-'))
    try {
      const dir = join(workspace, 'fresh')
      mkdirSync(join(dir, 'src'), { recursive: true })
      mkdirSync(join(dir, 'dist'), { recursive: true })
      mkdirSync(join(workspace, 'shared', 'src'), { recursive: true })
      writeFileSync(join(dir, 'package.json'), '{}')
      writeFileSync(join(dir, 'src', 'a.ts'), '')
      writeFileSync(join(dir, 'dist', 'index.mjs'), '')
      writeFileSync(join(workspace, 'shared', 'src', 'b.ts'), '')
      at(join(dir, 'package.json'), 100)
      at(join(dir, 'src', 'a.ts'), 100)
      at(join(dir, 'dist', 'index.mjs'), 200)
      at(join(workspace, 'shared', 'src', 'b.ts'), 150)
      expect(isStale(dir)).toBe(false)
      at(join(workspace, 'shared', 'src', 'b.ts'), 300)
      expect(isStale(dir)).toBe(true)
    } finally {
      rmSync(workspace, { recursive: true, force: true })
    }
  })
})

describe('ensureBuilt', () => {
  it('builds only the stale packages, in the order given', () => {
    pkg('a', 100, 200)
    pkg('b', 300, 200)
    pkg('c', 100)
    const exec = vi.fn()
    expect(ensureBuilt(root, ['a', 'b', 'c'], exec as never)).toEqual(['b', 'c'])
    expect(exec.mock.calls.map(([, args]) => args)).toEqual([
      ['--filter', '@gild-ui/b', 'build'],
      ['--filter', '@gild-ui/c', 'build'],
    ])
  })
})
