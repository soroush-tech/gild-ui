// The step over its fixture apps: `fixtures/<name>/before` is an app on an earlier version, `after`
// what migrate must make of it, and `reports.json` what it must leave to a person, each report with
// its step. An app on 0.3.x takes this step alone; one on 0.1 or on `@soroush.tech/design-system` 2.x
// takes every step from there in one run. `UPDATE_FIXTURES=1 vitest run` writes `after` and
// `reports.json` from the output, to be read in the diff.
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { MigrationApp } from '#src/migrate/step'
import { compareVersions } from '#src/migrate/versions'
import { STEPS } from '../index'
import { FAMILY } from '../gild-ui-0.3.0'
import {
  expectFamilyStep,
  expectFixtureMatches,
  expectNothingLeftToEdit,
  expectRunnerMovesCopy,
  FIXTURE_PM,
  rangesOf,
  runFixture,
  writeFixture,
} from '#src/migrate/testFixtures'
import { MOVED, step } from './index'

const ROOT = join(import.meta.dirname, 'fixtures')

/** An app for `plan`, from its package.json. */
function appOf(packageJson: object): MigrationApp {
  const text = JSON.stringify(packageJson, null, 2)
  return {
    packageJson: JSON.parse(text),
    packageManager: FIXTURE_PM,
    readFile: (path) => (path === 'package.json' ? text : undefined),
    listFiles: () => ['package.json'],
  }
}

describe('the step', () => {
  it('starts from any package of the family at 0.3, ends on 0.4.0, and is in the registry', () => {
    expectFamilyStep(step, FAMILY, { range: '0.3.x', version: '0.4.0' })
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
    expect(MOVED).toContain('@gild-ui/mcp')
  })

  it('changes nothing in an app that lists no package it moves', () => {
    expect(step.plan(appOf({ dependencies: { react: '^19.0.0' } }))).toEqual([])
  })
})

interface Fixture {
  name: string
  /** The steps the run takes, in order. */
  chain: string[]
}

/** The steps up to this one: the later ones have fixtures of their own that take this step on the way. */
const UP_TO_THIS = STEPS.filter(({ to }) => compareVersions(to.version, step.to.version) <= 0)

const FIXTURES: Fixture[] = [
  { name: 'family', chain: ['gild-ui-0.4.0'] },
  { name: 'icon', chain: ['gild-ui-0.4.0'] },
  { name: 'letter-spacings', chain: ['gild-ui-0.4.0'] },
  { name: 'next', chain: ['gild-ui-0.4.0'] },
  { name: 'switch-name', chain: ['gild-ui-0.4.0'] },
  { name: 'follows-system', chain: ['gild-ui-0.4.0'] },
  { name: 'tab-menu', chain: ['gild-ui-0.4.0'] },
  { name: 'selection-control', chain: ['gild-ui-0.4.0'] },
  { name: 'pal-neutral', chain: ['gild-ui-0.4.0'] },
  { name: 'ctrl-default-color', chain: ['gild-ui-0.4.0'] },
  { name: 'scheme-neutrals', chain: ['gild-ui-0.4.0'] },
  { name: 'scheme-chain', chain: ['gild-ui-0.4.0'] },
  { name: 'theme-groups', chain: ['gild-ui-0.4.0'] },
  { name: 'from-0.1', chain: ['gild-ui-0.2.0', 'gild-ui-0.3.0', 'gild-ui-0.4.0'] },
  { name: 'from-2x', chain: ['gild-ui-0.1.0', 'gild-ui-0.2.0', 'gild-ui-0.3.0', 'gild-ui-0.4.0'] },
]

describe.each(FIXTURES)('migrate over the fixture $name', ({ name, chain: ids }) => {
  const folder = join(ROOT, name)
  const run = runFixture(folder, UP_TO_THIS)

  if (process.env.UPDATE_FIXTURES) writeFixture(folder, run)

  it('takes every step from the version the app is on, in order', () => {
    expect(run.chain.map(({ id }) => id)).toEqual(ids)
  })

  it('makes exactly the files of after, and reports exactly reports.json', () => {
    expectFixtureMatches(folder, run)
  })

  it('moves every package of the family it lists and the command line, with nothing left to edit', () => {
    const ranges = rangesOf(run.tree, ['@gild-ui/react', ...MOVED])
    expect(ranges.length).toBeGreaterThan(1)
    // Each in the app's range style, at the step's version.
    expect(new Set(ranges.map((range) => range.replace(/^[~^]/, '')))).toEqual(new Set(['0.4.0']))
    expectNothingLeftToEdit(run, step, '0.3.0')
  })

  it('moves a copy through the runner in one run, and a second run changes nothing', async () => {
    await expectRunnerMovesCopy(run, UP_TO_THIS)
  })
})
