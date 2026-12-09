// The step over its fixture apps: `fixtures/<name>/before` is an app on Gild UI 0.1.0, `after` is
// what the step must make of it, and `reports.json` what it must leave to a person.
// `UPDATE_FIXTURES=1 vitest run` writes `after` and `reports.json` from the step's output, to be read
// in the diff.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { startPackages } from '../../chain'
import { planChain } from '../../simulate'
import { runMigrate } from '../../migrate'
import { STEPS } from '../index'
import inventory from '../gild-ui-0.1.0/inventory/inventory.json'
import { expectSecondRunChangesNothing, readTree, writeTree, type Tree } from '../../testFixtures'
import { createTestApp, createTestIo } from '../../../testApp'
import { CODE, reportTransferList } from './transferList'
import { FAMILY, step } from './index'

const ROOT = join(import.meta.dirname, 'fixtures')
const NAMES = ['family', 'vue-only', 'react-native-only', 'transfer-list']
const PM = { name: 'pnpm', isYarnBerry: false } as const

/** The package the runner finds the app on: the first the step starts from that it lists, at 0.1.0. */
function startOf(tree: Tree) {
  const { dependencies = {}, devDependencies = {} } = JSON.parse(tree['package.json'])
  const name = startPackages(step).find((start) => dependencies[start] ?? devDependencies[start])!
  return { package: name, version: '0.1.0' }
}

/** The step planned by the runner over `tree`: the files it leaves, and its reports. */
function runOver(tree: Tree) {
  const disk = { readFile: (path: string) => tree[path], listFiles: () => Object.keys(tree).sort() }
  const [result] = planChain([step], disk, PM, startOf(tree))
  const after = { ...tree }
  for (const edit of result.plan.edits) after[edit.path] = edit.after
  for (const file of result.plan.creates) after[file.path] = file.content
  const reports = result.reports.map(({ path, line, code }) => ({ path, line, id: code }))
  return { tree: after, reports, messages: result.reports.map(({ message }) => message) }
}

describe('the step', () => {
  it('starts from any package of the family at 0.1, ends on 0.2.0, and is in the registry', () => {
    expect(step.from).toEqual({ package: ['@gild-ui/react', ...FAMILY], range: '0.1.x' })
    expect(startPackages(step)).not.toContain('@gild-ui/react-hybrid')
    expect(step.to).toEqual({ package: '@gild-ui/react', version: '0.2.0' })
    expect(STEPS).toContain(step)
  })

  it('moves each package of the family the app lists, in its own section, and edits no file', () => {
    const packageJson = {
      dependencies: { '@gild-ui/vue': '^0.1.0', '@gild-ui/core': '^0.1.0' },
      devDependencies: { '@gild-ui/vue-markdown': '~0.1.0' },
    }
    const changes = step.plan({
      packageJson,
      packageManager: PM,
      readFile: () => "import { Button } from '@gild-ui/vue/Button'\n",
      listFiles: () => ['src/main.ts'],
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

  it('links to headings the docs on GitHub have', () => {
    const repository = join(import.meta.dirname, '../../../../../..')
    const [item] = reportTransferList('a.tsx', "import { TransferList } from '@gild-ui/react'\n")
    const links = [step.followUp!, item.kind === 'report' ? item.message : ''].map((text) =>
      /blob\/main\/(\S+)#(\S+)$/.exec(text)!
    )
    for (const [, file, anchor] of links) {
      const headings = readFileSync(join(repository, file), 'utf8')
        .split('\n')
        .filter((line) => line.startsWith('#'))
        .map((line) =>
          line
            .replace(/^#+\s*/, '')
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/\s/g, '-')
        )
      expect(headings, file).toContain(anchor)
    }
  })

  it('reports with a code of its own, which no item of the first step has', () => {
    expect((inventory as { id: string }[]).map(({ id }) => id)).not.toContain(CODE)
  })
})

describe.each(NAMES)('the step over the fixture %s', (name) => {
  const folder = join(ROOT, name)
  const before = readTree(join(folder, 'before'))
  const start = startOf(before)
  const outcome = runOver(before)

  if (process.env.UPDATE_FIXTURES) {
    writeTree(join(folder, 'after'), outcome.tree)
    writeFileSync(join(folder, 'reports.json'), `${JSON.stringify(outcome.reports, null, 2)}\n`)
  }

  it('makes exactly the files of after, and reports exactly reports.json', () => {
    expect(outcome.tree).toEqual(readTree(join(folder, 'after')))
    expect(outcome.reports).toEqual(JSON.parse(readFileSync(join(folder, 'reports.json'), 'utf8')))
    for (const message of outcome.messages)
      expect(message).toMatch(/^\[[A-Z0-9-]+\] .*https:\/\/\S+$/)
  })

  it('moves every package of the family it lists, and has nothing left to do on the app it made', () => {
    const json = JSON.parse(outcome.tree['package.json'])
    const ranges = startPackages(step).flatMap((pkg) =>
      [json.dependencies?.[pkg], json.devDependencies?.[pkg]].filter(Boolean)
    )
    expect(ranges.length).toBeGreaterThan(0)
    expect(new Set(ranges)).toEqual(new Set(['^0.2.0']))
    const [result] = planChain(
      [step],
      { readFile: (path) => outcome.tree[path], listFiles: () => Object.keys(outcome.tree).sort() },
      PM,
      start
    )
    expect(result.plan.edits).toEqual([])
  })

  it('moves a copy through the runner, and a second run changes nothing', async () => {
    const root = createTestApp(before)
    const first = createTestIo(root)
    expect(
      await runMigrate({ isConfirmed: true, isDryRun: false, to: undefined }, first.io, [step])
    ).toBe(outcome.reports.length > 0 ? 2 : 0)
    expect(first.getOutput()).toContain(
      `from ${start.package} 0.1.0 to ${start.package} 0.2.0 in 1 step:`
    )
    expect(readTree(root)).toMatchObject(outcome.tree)
    await expectSecondRunChangesNothing(
      root,
      step,
      `Already on ${start.package} 0.2.0: migrate has nothing to do.\n`
    )
  })
})
