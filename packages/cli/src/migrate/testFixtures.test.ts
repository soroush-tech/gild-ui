// @vitest-environment node
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readTree, runFixture, writeFixture, writeTree } from './testFixtures'
import { TEST_APP_FILES, TEST_STEPS } from './testSteps'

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

describe('writeFixture', () => {
  it('writes the app a run made as after, and its reports as reports.json', () => {
    const reports = [{ step: 'gild-ui-0.4.0', path: 'package.json', line: 2, id: 'CLI-001' }]
    writeFixture(root, { tree: { 'package.json': '{}' }, reports })
    expect(readTree(join(root, 'after'))).toEqual({ 'package.json': '{}' })
    expect(JSON.parse(readFileSync(join(root, 'reports.json'), 'utf8'))).toEqual(reports)
  })
})

describe('runFixture', () => {
  it('applies every plan of the chain from the version the app is on: its edits and the files it creates', () => {
    writeTree(join(root, 'before'), TEST_APP_FILES)
    const run = runFixture(root, TEST_STEPS)
    expect(run.start).toMatchObject({ package: '@test/a', version: '1.2.0' })
    expect(run.chain).toEqual(TEST_STEPS)
    expect(run.tree['src/main.ts']).toContain('latestName()')
    expect(run.tree['src/generated.ts']).toBe('// 2 files\n')
    expect(run.reports.map(({ step, id }) => `${step} ${id}`)).toEqual([
      'test-a-2.0.0 T-LEGACY',
      'test-a-3.0.0 T-BUILD',
    ])
  })
})
