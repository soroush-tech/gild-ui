// The step over its fixture apps: `fixtures/<name>/before` is an app on an earlier version, `after`
// what migrate must make of it, and `reports.json` what it must leave to a person, each report with
// its step. An app on 0.4.x takes this step alone; one on 0.3 takes the step to 0.4.0 first, in the
// same run. `UPDATE_FIXTURES=1 vitest run` writes `after` and `reports.json` from the output, to be
// read in the diff.
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { MigrationApp } from '#src/migrate/step'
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
import { STEPS } from '../index'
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
  it('starts from any package of the family at 0.4, ends on 0.5.0, and is in the registry', () => {
    expectFamilyStep(step, FAMILY, { range: '0.4.x', version: '0.5.0' })
  })

  it('moves each package of the family, the MCP server and the command line the app lists, in its own section and range style', () => {
    const app = appOf({
      dependencies: {
        '@gild-ui/react-hybrid': '^0.4.0',
        '@gild-ui/core': '0.4.0',
        '@gild-ui/next': '~0.4.0',
      },
      devDependencies: {
        '@gild-ui/vue-markdown': '~0.4.1',
        '@gild-ui/mcp': '^0.4.0',
        '@gild-ui/cli': '0.4.0',
      },
    })
    expect(step.plan(app)).toEqual(
      [
        ['@gild-ui/core', '0.5.0'],
        ['@gild-ui/react-hybrid', '^0.5.0'],
        ['@gild-ui/vue-markdown', '~0.5.0'],
        ['@gild-ui/next', '~0.5.0'],
        ['@gild-ui/mcp', '^0.5.0'],
        ['@gild-ui/cli', '0.5.0'],
      ].map(([name, range]) => ({ kind: 'dependency', action: 'update', name, range }))
    )
    expect(MOVED).not.toContain('@gild-ui/react')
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

const FIXTURES: Fixture[] = [
  { name: 'family', chain: ['gild-ui-0.5.0'] },
  { name: 'style-cache', chain: ['gild-ui-0.5.0'] },
  { name: 'get-style-cache', chain: ['gild-ui-0.5.0'] },
  { name: 'from-0.3', chain: ['gild-ui-0.4.0', 'gild-ui-0.5.0'] },
]

describe.each(FIXTURES)('migrate over the fixture $name', ({ name, chain: ids }) => {
  const folder = join(ROOT, name)
  const run = runFixture(folder, STEPS)

  if (process.env.UPDATE_FIXTURES) writeFixture(folder, run)

  it('takes every step from the version the app is on, in order', () => {
    expect(run.chain.map(({ id }) => id)).toEqual(ids)
  })

  it('makes exactly the files of after, and reports exactly reports.json', () => {
    expectFixtureMatches(folder, run)
    for (const { message } of run.plans.at(-1)!.reports)
      expect(message).toMatch(/^\[[A-Z0-9-]+\] .*https:\/\/\S+$/)
  })

  it('moves every package of the family it lists, the MCP server and the command line, with nothing left to edit', () => {
    const ranges = rangesOf(run.tree, ['@gild-ui/react', ...MOVED])
    expect(ranges.length).toBeGreaterThan(1)
    // Each in the app's range style, at the step's version.
    expect(new Set(ranges.map((range) => range.replace(/^[~^]/, '')))).toEqual(new Set(['0.5.0']))
    expectNothingLeftToEdit(run, step, '0.4.0')
  })

  it('moves a copy through the runner in one run, and a second run changes nothing', async () => {
    await expectRunnerMovesCopy(run, STEPS)
  })
})
