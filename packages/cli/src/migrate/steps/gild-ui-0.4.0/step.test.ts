// The step over its fixture apps: `fixtures/<name>/before` is an app on an earlier version, `after`
// what migrate must make of it, and `reports.json` what it must leave to a person, each report with
// its step. An app on 0.3.x takes this step alone; one on 0.1 or on `@soroush.tech/design-system` 2.x
// takes every step from there in one run. `UPDATE_FIXTURES=1 vitest run` writes `after` and
// `reports.json` from the output, to be read in the diff.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { filterAppFiles } from '../../../detect/ignore'
import { buildChain, startPackages } from '../../chain'
import { detectStart } from '../../detectVersion'
import { planChain } from '../../simulate'
import { runMigrate } from '../../migrate'
import type { MigrationApp } from '../../step'
import { STEPS } from '../index'
import { FAMILY } from '../gild-ui-0.3.0'
import { expectSecondRunChangesNothing, readTree, writeTree, type Tree } from '../../testFixtures'
import { createTestApp, createTestIo } from '../../../testApp'
import { MOVED, step } from './index'

const ROOT = join(import.meta.dirname, 'fixtures')
const PM = { name: 'pnpm', isYarnBerry: false } as const

/** An app for `plan`, from its package.json. */
function appOf(packageJson: object): MigrationApp {
  const text = JSON.stringify(packageJson, null, 2)
  return {
    packageJson: JSON.parse(text),
    packageManager: PM,
    readFile: (path) => (path === 'package.json' ? text : undefined),
    listFiles: () => ['package.json'],
  }
}

describe('the step', () => {
  it('starts from any package of the family at 0.3, ends on 0.4.0, and is in the registry', () => {
    expect(step.from).toEqual({ package: ['@gild-ui/react', ...FAMILY], range: '0.3.x' })
    expect(startPackages(step)).toContain('@gild-ui/react-hybrid')
    expect(step.to).toEqual({ package: '@gild-ui/react', version: '0.4.0' })
    expect(STEPS).toContain(step)
  })

  it('moves each package of the family and the command line the app lists, in its own section and range style', () => {
    const app = appOf({
      dependencies: { '@gild-ui/react-hybrid': '^0.3.0', '@gild-ui/core': '0.3.0' },
      devDependencies: { '@gild-ui/vue-markdown': '~0.3.1', '@gild-ui/cli': '0.3.0' },
    })
    expect(step.plan(app)).toEqual(
      [
        ['@gild-ui/core', '0.4.0'],
        ['@gild-ui/react-hybrid', '^0.4.0'],
        ['@gild-ui/vue-markdown', '~0.4.0'],
        ['@gild-ui/cli', '0.4.0'],
      ].map(([name, range]) => ({ kind: 'dependency', action: 'update', name, range }))
    )
    expect(MOVED).not.toContain('@gild-ui/react')
    expect(MOVED).toContain('@gild-ui/cli')
  })

  it('changes nothing in an app that lists no package it moves', () => {
    expect(step.plan(appOf({ dependencies: { '@gild-ui/mcp': '^0.2.0' } }))).toEqual([])
  })
})

interface Fixture {
  name: string
  /** The steps the run takes, in order. */
  chain: string[]
}

const FIXTURES: Fixture[] = [
  { name: 'family', chain: ['gild-ui-0.4.0'] },
  { name: 'from-0.1', chain: ['gild-ui-0.2.0', 'gild-ui-0.3.0', 'gild-ui-0.4.0'] },
  { name: 'from-2x', chain: ['gild-ui-0.1.0', 'gild-ui-0.2.0', 'gild-ui-0.3.0', 'gild-ui-0.4.0'] },
]

describe.each(FIXTURES)('migrate over the fixture $name', ({ name, chain: ids }) => {
  const folder = join(ROOT, name)
  const before = readTree(join(folder, 'before'))
  const listFiles = (tree: Tree) => () =>
    filterAppFiles(Object.keys(tree).sort(), (path) => tree[path])
  const start = detectStart(createTestApp(before), JSON.parse(before['package.json']), STEPS) as {
    package: string
    version: string
  }
  const result = buildChain(STEPS, start)
  const chain = 'chain' in result ? result.chain : []
  const plans = planChain(
    chain,
    { readFile: (path) => before[path], listFiles: listFiles(before) },
    PM,
    start
  )
  const tree = { ...before }
  for (const { plan } of plans) {
    for (const edit of plan.edits) tree[edit.path] = edit.after
    for (const file of plan.creates) tree[file.path] = file.content
  }
  const reports = plans.flatMap(({ step: { id }, reports: items }) =>
    items.map(({ path, line, code }) => ({ step: id, path, line, id: code }))
  )
  const end = `${start.package.startsWith('@gild-ui/') ? start.package : '@gild-ui/react'} 0.4.0`

  if (process.env.UPDATE_FIXTURES) {
    writeTree(join(folder, 'after'), tree)
    writeFileSync(join(folder, 'reports.json'), `${JSON.stringify(reports, null, 2)}\n`)
  }

  it('takes every step from the version the app is on, in order', () => {
    expect(chain.map(({ id }) => id)).toEqual(ids)
  })

  it('makes exactly the files of after, and reports exactly reports.json', () => {
    expect(tree).toEqual(readTree(join(folder, 'after')))
    expect(reports).toEqual(JSON.parse(readFileSync(join(folder, 'reports.json'), 'utf8')))
  })

  it('moves every package of the family it lists and the command line, with nothing left to edit', () => {
    const json = JSON.parse(tree['package.json'])
    const sections = [json.dependencies ?? {}, json.devDependencies ?? {}]
    const ranges = ['@gild-ui/react', ...MOVED].flatMap((pkg) =>
      sections.map((section) => section[pkg]).filter(Boolean)
    )
    expect(ranges.length).toBeGreaterThan(1)
    // Each in the app's range style, at the step's version.
    expect(new Set(ranges.map((range: string) => range.replace(/^[~^]/, '')))).toEqual(
      new Set(['0.4.0'])
    )
    const [again] = planChain(
      [step],
      { readFile: (path) => tree[path], listFiles: listFiles(tree) },
      PM,
      { package: end.split(' ')[0], version: '0.3.0' }
    )
    expect(again.plan.edits).toEqual([])
  })

  it('moves a copy through the runner in one run, and a second run changes nothing', async () => {
    const root = createTestApp(before)
    const first = createTestIo(root)
    expect(await runMigrate({ isConfirmed: true, isDryRun: false, to: undefined }, first.io)).toBe(
      reports.length > 0 ? 2 : 0
    )
    const count = ids.length === 1 ? '1 step' : `${ids.length} steps`
    expect(first.getOutput()).toContain(
      `from ${start.package} ${start.version} to ${end} in ${count}:`
    )
    expect(readTree(root)).toMatchObject(tree)
    await expectSecondRunChangesNothing(
      root,
      STEPS,
      `Already on ${end}: migrate has nothing to do.\n`
    )
  })
})
