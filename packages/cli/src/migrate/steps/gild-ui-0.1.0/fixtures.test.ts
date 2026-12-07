// The step over each fixture app: `fixtures/<name>/before` is an app on @soroush.tech/design-system
// 2.2.0, `after` is what the step must make of it, and `reports.json` is what it must leave to the
// person (path, line and the inventory item), exactly. `UPDATE_FIXTURES=1 vitest run` writes the
// `after` and `reports.json` of every fixture from the step's output, to be read in the diff.
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'
import { describe, expect, it } from 'vitest'
import { filterAppFiles } from '../../../detect/ignore'
import { planChain } from '../../simulate'
import { runMigrate } from '../../migrate'
import { createTestApp, createTestIo } from '../../../testApp'
import { PREVIOUS_ENGINE } from './data'
import inventory from './inventory/inventory.json'
import { step } from './index'

/** The inventory's notes to itself, which a message a person reads never holds. */
const NOTES = [
  'the step',
  'Report ',
  'Report-only',
  'greps',
  '(same detection',
  'file:line',
  'the user',
]
/** The previous engine's name, which no message says either: the import on the line is enough. */
const ENGINE = PREVIOUS_ENGINE.scope.slice(1, -1)

/** What is wrong with the words of a message: a note of the inventory, the engine's name, a sentence left open. */
function wordingProblems(message: string): string[] {
  const text = message.toLowerCase()
  const problems = NOTES.filter((note) => text.includes(note.toLowerCase()))
  if (text.includes(ENGINE)) problems.push('names the previous engine')
  // A sentence ends on a full stop, a bracket, or the link it gives.
  if (!/[.)]$|\/$|https:\/\/\S+$/.test(message)) problems.push('ends before its sentence does')
  return problems
}

describe('the messages', () => {
  it('say what is wrong at the place and what to do, in words for a person', () => {
    for (const { id, message } of inventory as { id: string; message?: string }[]) {
      if (message) expect(wordingProblems(`[${id}] ${message}`), id).toEqual([])
    }
    expect(wordingProblems('[X] The step greps the output of emotion: Report it')).toEqual([
      'the step',
      'Report ',
      'greps',
      'names the previous engine',
      'ends before its sentence does',
    ])
  })
})

const ROOT = join(import.meta.dirname, 'fixtures')
const NAMES = [
  'docs-app',
  'init-templates',
  'synthetic',
  'next-instrumentation',
  'next-14',
  'astro',
  'single-theme',
  'start-theme',
]
const PM = { name: 'pnpm', isYarnBerry: false } as const
const START = { package: '@soroush.tech/design-system', version: '2.2.0' }

type Tree = Record<string, string>

function readTree(folder: string, prefix = ''): Tree {
  const tree: Tree = {}
  for (const entry of readdirSync(join(folder, prefix), { withFileTypes: true })) {
    const path = posix.join(prefix, entry.name)
    if (entry.isDirectory()) Object.assign(tree, readTree(folder, path))
    else tree[path] = readFileSync(join(folder, path), 'utf8')
  }
  return tree
}

function writeTree(folder: string, tree: Tree): void {
  rmSync(folder, { recursive: true, force: true })
  for (const [path, text] of Object.entries(tree)) {
    mkdirSync(dirname(join(folder, path)), { recursive: true })
    writeFileSync(join(folder, path), text)
  }
}

interface Outcome {
  tree: Tree
  reports: { path: string; line: number | undefined; id: string; message: string }[]
}

/** The files of a tree the runner lists: none of build output, or that a `.gitignore` ignores. */
const listFiles = (tree: Tree) => () =>
  filterAppFiles(Object.keys(tree).sort(), (path) => tree[path])

/** The step planned by the runner over `before`, as the files it leaves and the reports. */
function runOver(before: Tree): Outcome {
  const disk = { readFile: (path: string) => before[path], listFiles: listFiles(before) }
  const [result] = planChain([step], disk, PM, START)
  const tree = { ...before }
  for (const edit of result.plan.edits) tree[edit.path] = edit.after
  for (const file of result.plan.creates) tree[file.path] = file.content
  const reports = result.reports.map(({ path, line, message }) => ({
    path,
    line,
    id: /^\[([A-Z0-9-]+)\]/.exec(message)?.[1] ?? 'CHECK',
    message,
  }))
  return { tree, reports }
}

const summary = ({ reports }: Outcome) => reports.map(({ path, line, id }) => ({ path, line, id }))

describe.each(NAMES)('the step over the fixture %s', (name) => {
  const folder = join(ROOT, name)
  const before = readTree(join(folder, 'before'))
  const outcome = runOver(before)

  if (process.env.UPDATE_FIXTURES) {
    writeTree(join(folder, 'after'), outcome.tree)
    writeFileSync(join(folder, 'reports.json'), `${JSON.stringify(summary(outcome), null, 2)}\n`)
  }

  it('makes exactly the files of after', () => {
    expect(Object.keys(outcome.tree).sort()).toEqual(
      Object.keys(readTree(join(folder, 'after'))).sort()
    )
    expect(outcome.tree).toEqual(readTree(join(folder, 'after')))
  })

  it('reports exactly the places of reports.json, in the inventory words', () => {
    expect(summary(outcome)).toEqual(JSON.parse(readFileSync(join(folder, 'reports.json'), 'utf8')))
    const items = new Map(
      (inventory as { id: string; message?: string }[]).map((item) => [item.id, item.message])
    )
    for (const { id, message } of outcome.reports) {
      if (items.has(id)) expect(message).toContain(items.get(id))
    }
  })

  it('words every item it leaves for a person', () => {
    for (const { id, message } of outcome.reports) expect(wordingProblems(message), id).toEqual([])
  })

  it('leaves build output alone: it is in after as it is in before', () => {
    for (const path of Object.keys(before).filter((file) => file.startsWith('storybook-static/'))) {
      expect(outcome.tree[path]).toBe(before[path])
      expect(outcome.reports.map((report) => report.path)).not.toContain(path)
    }
  })

  it('has nothing left to edit in the files it made', () => {
    const [result] = planChain(
      [step],
      { readFile: (path) => outcome.tree[path], listFiles: listFiles(outcome.tree) },
      PM,
      START
    )
    expect(result.plan.edits).toEqual([])
    expect(result.plan.creates).toEqual([])
  })

  it('moves a copy through the runner, and a second run changes nothing', async () => {
    const root = createTestApp(before)
    const first = createTestIo(root)
    expect(
      await runMigrate({ isConfirmed: true, isDryRun: false, to: undefined }, first.io, [step])
    ).toBe(outcome.reports.length > 0 ? 2 : 0)
    expect(readTree(root, '')).toMatchObject(
      Object.fromEntries(Object.entries(outcome.tree).filter(([path]) => path !== 'package.json'))
    )
    // An app with a formatter has exactly the files the step changed formatted, before the install.
    const format = first.commands.find(({ args }) => args.includes('prettier'))
    if (before['.prettierrc.json'] === undefined) expect(format).toBeUndefined()
    else {
      const changed = Object.keys(outcome.tree).filter(
        (path) => outcome.tree[path] !== before[path]
      )
      expect(first.commands.indexOf(format!)).toBe(0)
      expect(new Set(format!.args.slice(format!.args.indexOf('--ignore-unknown') + 1))).toEqual(
        new Set(changed)
      )
    }
    const written = readTree(root)
    const mtimes = Object.keys(written).map((path) => statSync(join(root, path)).mtimeMs)
    const second = createTestIo(root)
    expect(
      await runMigrate({ isConfirmed: true, isDryRun: false, to: undefined }, second.io, [step])
    ).toBe(3)
    expect(second.getOutput()).toBe('Already on @gild-ui/react 0.1.0: migrate has nothing to do.\n')
    expect(second.commands).toEqual([])
    expect(readTree(root)).toEqual(written)
    expect(Object.keys(written).map((path) => statSync(join(root, path)).mtimeMs)).toEqual(mtimes)
  })
})
