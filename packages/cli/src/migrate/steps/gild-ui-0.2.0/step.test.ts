// The step over its fixture app: `fixtures/<name>/before` is an app on Gild UI 0.1.0, `after` is what
// the step must make of it, and `reports.json` what it must leave to a person (nothing).
// `UPDATE_FIXTURES=1 vitest run` writes `after` and `reports.json` from the step's output, to be read
// in the diff.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { planChain } from '../../simulate'
import { runMigrate } from '../../migrate'
import { STEPS } from '../index'
import { expectSecondRunChangesNothing, readTree, writeTree, type Tree } from '../../testFixtures'
import { createTestApp, createTestIo } from '../../../testApp'
import { FAMILY, step } from './index'

const ROOT = join(import.meta.dirname, 'fixtures')
const NAMES = ['family']
const PM = { name: 'pnpm', isYarnBerry: false } as const
const START = { package: '@gild-ui/react', version: '0.1.0' }

/** The step planned by the runner over `tree`: the files it leaves, and its reports. */
function runOver(tree: Tree) {
  const disk = { readFile: (path: string) => tree[path], listFiles: () => Object.keys(tree).sort() }
  const [result] = planChain([step], disk, PM, START)
  const after = { ...tree }
  for (const edit of result.plan.edits) after[edit.path] = edit.after
  for (const file of result.plan.creates) after[file.path] = file.content
  const reports = result.reports.map(({ path, line, code }) => ({ path, line, id: code }))
  return { tree: after, reports }
}

describe('the step', () => {
  it('starts from any 0.1 of the React package and ends on 0.2.0, as the registry carries it', () => {
    expect(step.from).toEqual({ package: '@gild-ui/react', range: '0.1.x' })
    expect(step.to).toEqual({ package: '@gild-ui/react', version: '0.2.0' })
    expect(STEPS).toContain(step)
  })

  it('moves each package of the family the app lists, in its own section, and asks for nothing else', () => {
    const packageJson = {
      dependencies: { '@gild-ui/vue': '^0.1.0', '@gild-ui/core': '^0.1.0' },
      devDependencies: { '@gild-ui/vue-markdown': '~0.1.0' },
    }
    const changes = step.plan({
      packageJson,
      packageManager: PM,
      readFile: () => undefined,
      listFiles: () => [],
    })
    expect(changes).toEqual(
      ['@gild-ui/core', '@gild-ui/vue', '@gild-ui/vue-markdown'].map((name) => ({
        kind: 'dependency',
        action: 'update',
        name,
        range: '^0.2.0',
      }))
    )
    expect(FAMILY).not.toContain('@gild-ui/react')
  })
})

describe.each(NAMES)('the step over the fixture %s', (name) => {
  const folder = join(ROOT, name)
  const before = readTree(join(folder, 'before'))
  const outcome = runOver(before)

  if (process.env.UPDATE_FIXTURES) {
    writeTree(join(folder, 'after'), outcome.tree)
    writeFileSync(join(folder, 'reports.json'), `${JSON.stringify(outcome.reports, null, 2)}\n`)
  }

  it('makes exactly the files of after, and reports exactly reports.json', () => {
    expect(outcome.tree).toEqual(readTree(join(folder, 'after')))
    expect(outcome.reports).toEqual(JSON.parse(readFileSync(join(folder, 'reports.json'), 'utf8')))
  })

  it('has nothing left to do on the app it made', () => {
    const [result] = planChain(
      [step],
      { readFile: (path) => outcome.tree[path], listFiles: () => Object.keys(outcome.tree).sort() },
      PM,
      START
    )
    expect(result.dependencies.filter(({ range, previous }) => range !== previous)).toEqual([])
  })

  it('moves a copy through the runner, and a second run changes nothing', async () => {
    const root = createTestApp(before)
    const first = createTestIo(root)
    expect(
      await runMigrate({ isConfirmed: true, isDryRun: false, to: undefined }, first.io, [step])
    ).toBe(0)
    expect(readTree(root)).toMatchObject(outcome.tree)
    await expectSecondRunChangesNothing(
      root,
      step,
      'Already on @gild-ui/react 0.2.0: migrate has nothing to do.\n'
    )
  })
})
