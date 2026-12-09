// @vitest-environment node
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readTree, writeTree } from './testFixtures'

let root: string
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'test-fixtures-'))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('writeTree and readTree', () => {
  it('write the files of a tree at any depth, and read them back by path with /', () => {
    const tree = { 'package.json': '{}', 'src/app/App.tsx': 'export {}\n' }
    writeTree(join(root, 'app'), tree)
    expect(readTree(join(root, 'app'))).toEqual(tree)
  })

  it('leave nothing of what the folder held before', () => {
    writeTree(join(root, 'app'), { 'old.ts': '' })
    writeTree(join(root, 'app'), { 'new.ts': '' })
    expect(existsSync(join(root, 'app', 'old.ts'))).toBe(false)
    expect(readTree(join(root, 'app'))).toEqual({ 'new.ts': '' })
  })
})
