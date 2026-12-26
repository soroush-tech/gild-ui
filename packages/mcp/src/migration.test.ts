import { describe, it, expect } from 'vitest'
import { migrateCommand, planMigration, renderMigration, type MigrationPlan } from './migration'
import type { MigrationGuide } from './types'

const guide = (version: string, from: string): MigrationGuide => ({
  id: `gild-ui-${version}`,
  version,
  from,
  title: `Migrate to Gild UI ${version}`,
  summary: `Moves an app from ${from} to ${version}.`,
  body: `### What it changes\n\nThe family moves to ${version}.\n`,
  url: 'https://gild-ui.soroush.design/cli/',
})

const GUIDES = [guide('0.1.0', '2.x'), guide('0.2.0', '0.1.x'), guide('0.3.0', '0.2.x')]

const stepsOf = (plan: MigrationPlan): string[] => {
  if (plan.kind === 'error') throw new Error(plan.message)
  return plan.steps.map((step) => step.version)
}

const messageOf = (plan: MigrationPlan): string => (plan.kind === 'error' ? plan.message : '')

describe('planMigration', () => {
  it('takes every step after the version the app is on, up to the target', () => {
    expect(stepsOf(planMigration(GUIDES, '0.3.0', '0.1.0', '0.3.0'))).toEqual(['0.2.0', '0.3.0'])
    expect(stepsOf(planMigration(GUIDES, '0.3.0', '0.1.2', '0.2.1'))).toEqual(['0.2.0'])
    expect(stepsOf(planMigration(GUIDES, '0.3.1', '0.2'))).toEqual(['0.3.0'])
  })

  it('moves to the latest when no target is given', () => {
    const plan = planMigration(GUIDES, '0.3.1', '0.1')
    expect(plan).toMatchObject({ from: '0.1.0', to: '0.3.1' })
    expect(stepsOf(plan)).toEqual(['0.2.0', '0.3.0'])
  })

  it('takes a step to a prerelease of its version, and from a prerelease before it', () => {
    expect(stepsOf(planMigration(GUIDES, '0.3.0', '0.1.0', '0.3.0-alpha.1'))).toEqual([
      '0.2.0',
      '0.3.0',
    ])
    expect(stepsOf(planMigration(GUIDES, '0.3.0', '0.3.0-alpha.1', '0.3.0'))).toEqual(['0.3.0'])
  })

  it('starts at the first step from the package it starts from', () => {
    expect(stepsOf(planMigration(GUIDES, '0.3.0', '2.x'))).toEqual(['0.1.0', '0.2.0', '0.3.0'])
    expect(stepsOf(planMigration(GUIDES, '0.3.0', '2.2.0', '0.1.0'))).toEqual(['0.1.0'])
  })

  it('has no step between two versions of one step', () => {
    expect(stepsOf(planMigration(GUIDES, '0.3.1', '0.3.0', '0.3.1'))).toEqual([])
    expect(stepsOf(planMigration(GUIDES, '0.3.1', '0.3.1'))).toEqual([])
  })

  it('refuses what is no version', () => {
    expect(messageOf(planMigration(GUIDES, '0.3.0', 'old'))).toBe(
      '"old" is not a version. Give one as 0.3.0, 0.3 or 2.x.'
    )
    expect(messageOf(planMigration(GUIDES, '0.3.0', '0.1.0', 'next'))).toBe(
      '"next" is not a version. Give one as 0.4.0, or omit it for 0.3.0.'
    )
  })

  it('refuses a target before the first step, or after the latest version it knows', () => {
    expect(messageOf(planMigration(GUIDES, '0.3.0', '2.x', '0.0.9'))).toContain(
      'Unknown target 0.0.9: the first step of migrate ends on 0.1.0'
    )
    expect(messageOf(planMigration(GUIDES, '0.3.0', '0.1.0', '0.4.0'))).toContain(
      'Unknown target 0.4.0: the latest version of Gild UI this server knows is 0.3.0.'
    )
  })

  it('moves forward only', () => {
    expect(messageOf(planMigration(GUIDES, '0.3.0', '0.3.0', '0.2.0'))).toContain(
      '0.3.0 is not before 0.2.0: migrate moves an app forward only.'
    )
  })

  it('refuses a version no step starts from', () => {
    for (const from of ['0.0.5', '1.0.0', '3.0.0']) {
      expect(messageOf(planMigration(GUIDES, '0.3.0', from))).toContain(
        `No step of migrate starts from ${from}. Give a version of Gild UI from 0.1.0 to 0.3.0, or 2.x for the first step, \`gild-ui-0.1.0\``
      )
    }
  })

  it('says so when it carries no guide', () => {
    expect(messageOf(planMigration([], '0.3.0', '0.1.0'))).toBe(
      'This server carries no guide of a step of migrate.'
    )
  })
})

describe('renderMigration', () => {
  it('gives the command, the steps in order, then the guide of each', () => {
    const text = renderMigration(planMigration(GUIDES, '0.3.0', '0.1.0'))
    expect(text).toContain(`\`\`\`sh\n${migrateCommand('0.3.0')}\n\`\`\``)
    expect(text).toContain('npx @gild-ui/cli migrate --to 0.3.0')
    expect(text).toContain('these 2 steps, in order')
    expect(text).toContain(
      '1. `gild-ui-0.2.0` - Moves an app from 0.1.x to 0.2.0.\n2. `gild-ui-0.3.0` - Moves an app from 0.2.x to 0.3.0.'
    )
    expect(text.indexOf('## Migrate to Gild UI 0.2.0')).toBeLessThan(
      text.indexOf('## Migrate to Gild UI 0.3.0')
    )
    expect(text).toContain('What to check once the app runs: https://gild-ui.soroush.design/cli/')
  })

  it('names one step as one', () => {
    expect(renderMigration(planMigration(GUIDES, '0.3.0', '0.2.0'))).toContain(
      'It takes this step:'
    )
  })

  it('says there is nothing to migrate, and the range to set', () => {
    expect(renderMigration(planMigration(GUIDES, '0.3.1', '0.3.0'))).toContain(
      'Nothing to migrate from 0.3.0 to 0.3.1'
    )
  })

  it('gives an error as it is', () => {
    expect(renderMigration({ kind: 'error', message: 'No.' })).toBe('No.')
  })
})
