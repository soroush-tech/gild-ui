// Test helpers for the fixtures of a migration step: an app as its files by path, read from a folder
// and written to one, and the check that a second run of the step changes nothing.
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'
import { expect } from 'vitest'
import { createTestIo } from '../testApp'
import { runMigrate } from './migrate'
import type { MigrationStep } from './step'

/** An app's files, by path with `/`. */
export type Tree = Record<string, string>

/** The files under `folder`, at any depth. */
export function readTree(folder: string, prefix = ''): Tree {
  const tree: Tree = {}
  for (const entry of readdirSync(join(folder, prefix), { withFileTypes: true })) {
    const path = posix.join(prefix, entry.name)
    if (entry.isDirectory()) Object.assign(tree, readTree(folder, path))
    else tree[path] = readFileSync(join(folder, path), 'utf8')
  }
  return tree
}

/** Makes `folder` hold the files of `tree` and nothing else. */
export function writeTree(folder: string, tree: Tree): void {
  rmSync(folder, { recursive: true, force: true })
  for (const [path, text] of Object.entries(tree)) {
    mkdirSync(dirname(join(folder, path)), { recursive: true })
    writeFileSync(join(folder, path), text)
  }
}

const mtimesOf = (root: string, tree: Tree) =>
  Object.keys(tree).map((path) => statSync(join(root, path)).mtimeMs)

/**
 * Runs `steps` again over the app at `root`, which they have moved: it says `output` and nothing
 * else, runs nothing, and writes no file, not even the same text.
 */
export async function expectSecondRunChangesNothing(
  root: string,
  steps: readonly MigrationStep[],
  output: string
): Promise<void> {
  const written = readTree(root)
  const mtimes = mtimesOf(root, written)
  const second = createTestIo(root)
  expect(
    await runMigrate({ isConfirmed: true, isDryRun: false, to: undefined }, second.io, steps)
  ).toBe(3)
  expect(second.getOutput()).toBe(output)
  expect(second.commands).toEqual([])
  expect(readTree(root)).toEqual(written)
  expect(mtimesOf(root, written)).toEqual(mtimes)
}
