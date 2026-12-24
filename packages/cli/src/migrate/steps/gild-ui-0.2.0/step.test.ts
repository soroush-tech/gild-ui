// The step over its fixture apps: `fixtures/<name>/before` is an app on Gild UI 0.1.0, `after` is
// what the step must make of it, and `reports.json` what it must leave to a person.
// `UPDATE_FIXTURES=1 vitest run` writes `after` and `reports.json` from the step's output, to be read
// in the diff.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { filterAppFiles } from '#src/detect/ignore'
import { buildChain, startPackages } from '#src/migrate/chain'
import { detectStart } from '#src/migrate/detectVersion'
import { planChain } from '#src/migrate/simulate'
import { compareVersions } from '#src/migrate/versions'
import { runMigrate } from '#src/migrate/migrate'
import { STEPS } from '../index'
import inventory from '../gild-ui-0.1.0/inventory/inventory.json'
import {
  expectSecondRunChangesNothing,
  readTree,
  writeTree,
  type Tree,
} from '#src/migrate/testFixtures'
import { createTestApp, createTestIo } from '#src/testApp'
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

describe('a --to past this step', () => {
  // soroush.tech ran `migrate --to 0.2.1-alpha.0` on an app of 0.1.0, pinned exactly, and got "no
  // step ends at 0.2.1-alpha.0" (exit 1); then a run that went through rewrote the pin as `^0.2.0`.
  it('runs this step and sets the family to the target, a prerelease exactly and a release in the app style', () => {
    const tree: Tree = {
      'package.json': JSON.stringify({
        dependencies: { '@gild-ui/react': '0.1.0', '@gild-ui/core': '~0.1.0', react: '^19.3.1' },
      }),
    }
    const disk = { readFile: (path: string) => tree[path], listFiles: () => Object.keys(tree) }
    const start = { package: '@gild-ui/react', version: '0.1.0' }
    const movedTo = (target: string) => {
      const result = buildChain(STEPS, start, target)
      const chain = 'chain' in result ? result.chain : []
      const plans = planChain(chain, disk, PM, start)
      return {
        ids: chain.map(({ id }) => id),
        dependencies: JSON.parse(plans.at(-1)!.plan.edits[0].after).dependencies,
      }
    }
    expect(movedTo('0.2.1-alpha.0')).toEqual({
      ids: ['gild-ui-0.2.0'],
      dependencies: {
        '@gild-ui/core': '0.2.1-alpha.0',
        '@gild-ui/react': '0.2.1-alpha.0',
        react: '^19.3.1',
      },
    })
    expect(movedTo('0.2.1').dependencies).toEqual({
      '@gild-ui/core': '~0.2.1',
      '@gild-ui/react': '0.2.1',
      react: '^19.3.1',
    })
    expect(movedTo('0.3.0-alpha.1').ids).toEqual(['gild-ui-0.2.0', 'gild-ui-0.3.0'])
  })
})

describe('the step', () => {
  it('starts from any package of the family at 0.1, ends on 0.2.0, and is in the registry', () => {
    expect(step.from).toEqual({ package: ['@gild-ui/react', ...FAMILY], range: '0.1.x' })
    expect(startPackages(step)).not.toContain('@gild-ui/react-hybrid')
    expect(step.to).toEqual({ package: '@gild-ui/react', version: '0.2.0' })
    expect(STEPS).toContain(step)
  })

  it('moves each package of the family the app lists, in its own section and range style, and edits no file', () => {
    const packageJson = {
      dependencies: { '@gild-ui/vue': '^0.1.0', '@gild-ui/core': '0.1.0' },
      devDependencies: { '@gild-ui/vue-markdown': '~0.1.0' },
    }
    const changes = step.plan({
      packageJson,
      packageManager: PM,
      readFile: () => "import { Button } from '@gild-ui/vue/Button'\n",
      listFiles: () => ['src/main.ts'],
    })
    expect(changes).toEqual(
      [
        ['@gild-ui/core', '0.2.0'],
        ['@gild-ui/vue', '^0.2.0'],
        ['@gild-ui/vue-markdown', '~0.2.0'],
      ].map(([name, range]) => ({ kind: 'dependency', action: 'update', name, range }))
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
    // Each in the app's range style, at the step's version.
    expect(new Set(ranges.map((range: string) => range.replace(/^[~^]/, '')))).toEqual(
      new Set(['0.2.0'])
    )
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
      [step],
      `Already on ${start.package} 0.2.0: migrate has nothing to do.\n`
    )
  })
})

/** The steps up to this one: the later ones have fixtures of their own that take this step on the way. */
const UP_TO_THIS = STEPS.filter(({ to }) => compareVersions(to.version, step.to.version) <= 0)

// Apps half moved: on `@soroush.tech/design-system` 2.x and on a Gild UI 0.1 package, `@gild-ui/vue`
// (half-moved) or `@gild-ui/react` (half-moved-react: a file still imports the old package, so the
// first step is not taken, though the app lists the package it ends on). The runner starts from the
// oldest version it is on, so one run takes the first step, then this one over the files the first
// left: `reports.json` holds the reports of both, each with its step. half-moved-react reads a file of
// the old package by path, so the first step keeps it: the second run knows the step was taken from
// the imports.
describe.each(['half-moved', 'half-moved-react'])(
  'the chain from 2.x over the fixture %s',
  (name) => {
    const folder = join(ROOT, name)
    const before = readTree(join(folder, 'before'))
    const listFiles = (tree: Tree) => () =>
      filterAppFiles(Object.keys(tree).sort(), (path) => tree[path])
    const start = detectStart(createTestApp(before), JSON.parse(before['package.json']), UP_TO_THIS)
    const result = buildChain(UP_TO_THIS, start as { package: string; version: string })
    const chain = 'chain' in result ? result.chain : []
    const plans = planChain(
      chain,
      { readFile: (path) => before[path], listFiles: listFiles(before) },
      PM,
      start as { package: string; version: string }
    )
    const tree = { ...before }
    for (const { plan } of plans) {
      for (const edit of plan.edits) tree[edit.path] = edit.after
      for (const file of plan.creates) tree[file.path] = file.content
    }
    const reports = plans.flatMap(({ step: { id }, reports: items }) =>
      items.map(({ path, line, code }) => ({ step: id, path, line, id: code }))
    )

    if (process.env.UPDATE_FIXTURES) {
      writeTree(join(folder, 'after'), tree)
      writeFileSync(join(folder, 'reports.json'), `${JSON.stringify(reports, null, 2)}\n`)
    }

    it('starts from 2.x, not from the Gild UI package the app lists, and takes both steps', () => {
      expect(start).toMatchObject({ package: '@soroush.tech/design-system', version: '2.2.0' })
      expect(chain.map(({ id }) => id)).toEqual(['gild-ui-0.1.0', 'gild-ui-0.2.0'])
      // The second step reads what the first wrote: the TransferList it moved to @gild-ui/react.
      expect(plans[1].plan.edits.map(({ path }) => path)).toEqual(['package.json'])
      expect(plans[1].reports.map(({ path, code }) => `${path} ${code}`)).toEqual([
        'src/Teams.tsx CMP-012',
      ])
    })

    it('makes exactly the files of after, and reports exactly reports.json', () => {
      expect(tree).toEqual(readTree(join(folder, 'after')))
      expect(reports).toEqual(JSON.parse(readFileSync(join(folder, 'reports.json'), 'utf8')))
      const json = JSON.parse(tree['package.json'])
      expect(json.dependencies['@soroush.tech/design-system']).toBeUndefined()
      expect(json.dependencies['@gild-ui/react']).toBe('^0.2.0')
      const gild = Object.keys(json.dependencies).filter((pkg) => pkg.startsWith('@gild-ui/'))
      expect(new Set(gild.map((pkg) => json.dependencies[pkg]))).toEqual(new Set(['^0.2.0']))
    })

    it('moves a copy through the runner in one run, and a second run changes nothing', async () => {
      const root = createTestApp(before)
      const first = createTestIo(root)
      expect(
        await runMigrate(
          { isConfirmed: true, isDryRun: false, to: undefined },
          first.io,
          UP_TO_THIS
        )
      ).toBe(2)
      expect(first.getOutput()).toContain(
        'from @soroush.tech/design-system 2.2.0 to @gild-ui/react 0.2.0 in 2 steps:'
      )
      expect(readTree(root)).toMatchObject(tree)
      await expectSecondRunChangesNothing(
        root,
        UP_TO_THIS,
        'Already on @gild-ui/react 0.2.0: migrate has nothing to do.\n'
      )
    })
  }
)
