import { describe, expect, it } from 'vitest'
import { buildChain, endOf, orderSteps, startPackages, targetSteps } from './chain'
import type { MigrationStep } from './step'
import { STEP_FAMILY, STEP_THREE, STEP_TWO, TEST_STEPS } from './testSteps'

const at = (version: string, name = '@test/a') => ({ package: name, version })
const ids = (result: ReturnType<typeof buildChain>) =>
  'chain' in result ? result.chain.map((step) => step.id) : result

// A step that changes package: @test/a 3.x becomes @test/b 4.0.0.
const RENAME: MigrationStep = {
  id: 'test-b-4.0.0',
  from: { package: '@test/a', range: '3.x' },
  to: { package: '@test/b', version: '4.0.0' },
  summary: 'a is b',
  plan: () => [],
}

// A family step whose packages are written in each range style, and a package of its scope at
// another version, which a target leaves as it is.
const STEP_FAMILY_STYLES: MigrationStep = {
  id: 'test-styles-4.0.0',
  from: { package: ['@test/a', '@test/b'], range: '3.x' },
  to: { package: '@test/a', version: '4.0.0' },
  summary: 'the family moves in its styles',
  plan: () => [
    { kind: 'dependency', action: 'update', name: '@test/b', range: '4.0.0' },
    { kind: 'dependency', action: 'update', name: '@test/c', range: '~4.0.0' },
    { kind: 'dependency', action: 'add', name: '@test/d', range: '^4.0.0' },
    { kind: 'dependency', action: 'add', name: '@test/helper', range: '^1.0.0' },
    { kind: 'dependency', action: 'remove', name: '@test/old' },
  ],
}

describe('startPackages and endOf', () => {
  it('read the one package a step starts from, or its family, and where an app is after it', () => {
    expect(startPackages(STEP_TWO)).toEqual(['@test/a'])
    expect(startPackages(STEP_FAMILY)).toEqual(['@test/a', '@test/b', '@test/c'])
    expect(endOf(STEP_TWO, at('1.0.0'))).toEqual(at('2.0.0'))
    expect(endOf(RENAME, at('3.0.0'))).toEqual(at('4.0.0', '@test/b'))
    // A family moves in place: the app stays on its own package.
    expect(endOf(STEP_FAMILY, at('3.0.0', '@test/c'))).toEqual(at('4.0.0', '@test/c'))
    expect(endOf(STEP_FAMILY, at('2.0.0', '@test/z'))).toEqual(at('4.0.0'))
  })
})

describe('orderSteps', () => {
  it('orders by the version a step ends on, without changing the list it is given', () => {
    const list = [STEP_THREE, STEP_TWO]
    expect(orderSteps(list)).toEqual([STEP_TWO, STEP_THREE])
    expect(list[0]).toBe(STEP_THREE)
  })
})

describe('buildChain', () => {
  it('takes one step when the app is on the version before the last', () => {
    expect(ids(buildChain(TEST_STEPS, at('2.1.0')))).toEqual(['test-a-3.0.0'])
  })

  it('chains the steps from the earliest version, whatever order they are listed in', () => {
    expect(ids(buildChain([STEP_THREE, STEP_TWO], at('1.2.0')))).toEqual([
      'test-a-2.0.0',
      'test-a-3.0.0',
    ])
  })

  it('stops at --to, mid-chain', () => {
    expect(ids(buildChain(TEST_STEPS, at('1.2.0'), '2.0.0'))).toEqual(['test-a-2.0.0'])
  })

  it('follows a step that changes the package', () => {
    expect(ids(buildChain([...TEST_STEPS, RENAME], at('1.0.0')))).toEqual([
      'test-a-2.0.0',
      'test-a-3.0.0',
      'test-b-4.0.0',
    ])
    expect(ids(buildChain([...TEST_STEPS, RENAME], at('0.5.0', '@test/b')))).toMatchObject({
      code: 1,
    })
  })

  it('has nothing to do for an app on the target or past it', () => {
    expect(buildChain(TEST_STEPS, at('3.0.0'))).toEqual({
      code: 0,
      message: 'Already on @test/a 3.0.0: migrate has nothing to do.',
    })
    expect(buildChain(TEST_STEPS, at('3.4.0'))).toMatchObject({ code: 0 })
    expect(buildChain(TEST_STEPS, at('3.0.0'), '3.0.0')).toMatchObject({ code: 0 })
  })

  it('refuses a --to before the version the app is on: it moves an app forward only', () => {
    expect(buildChain(TEST_STEPS, at('3.0.0'), '2.0.0')).toEqual({
      code: 1,
      message: 'migrate moves an app forward only: it is on @test/a 3.0.0, past 2.0.0.',
    })
    expect(buildChain(TEST_STEPS, at('3.0.0'), '3.0.0-alpha.1')).toMatchObject({ code: 1 })
  })

  it('says what it moves, for a version no step starts from', () => {
    expect(buildChain(TEST_STEPS, at('0.9.0'))).toEqual({
      code: 1,
      message:
        'migrate has no step for @test/a 0.9.0. It moves apps on: @test/a 1.x, @test/a 2.x. Move the app to one of those by hand first, then run migrate again.',
    })
    expect(buildChain(TEST_STEPS, at('1.0.0', '@test/z'))).toMatchObject({ code: 1 })
  })

  it('says where the chain stops when a step in the middle is missing', () => {
    const gap = { ...STEP_THREE, from: { package: '@test/a', range: '2.5.x' } }
    expect(buildChain([STEP_TWO, gap], at('1.0.0'))).toEqual({
      code: 1,
      message: 'migrate cannot reach 3.0.0: no step moves on from @test/a 2.0.0.',
    })
  })

  /** The ids of the chain, and the version its last step ends on. */
  const ends = (result: ReturnType<typeof buildChain>) =>
    'chain' in result
      ? [...result.chain.map((step) => step.id), result.chain.at(-1)!.to.version]
      : result

  it('takes a --to past the last step: every step, the last one ending on it', () => {
    expect(ends(buildChain(TEST_STEPS, at('1.0.0'), '3.0.1'))).toEqual([
      'test-a-2.0.0',
      'test-a-3.0.0',
      '3.0.1',
    ])
  })

  it("takes a --to that is a prerelease of a step's version: that step, as the prerelease holds its changes", () => {
    const result = buildChain(TEST_STEPS, at('1.2.0'), '3.0.0-alpha.4')
    expect(ends(result)).toEqual(['test-a-2.0.0', 'test-a-3.0.0', '3.0.0-alpha.4'])
    expect('chain' in result && result.chain.at(-1)!.to).toEqual(at('3.0.0-alpha.4'))
    expect(buildChain(TEST_STEPS, at('3.0.0-alpha.4'), '3.0.0-alpha.4')).toMatchObject({
      code: 0,
    })
  })

  it("takes a --to that is a prerelease of the first step's version: that step alone", () => {
    expect(ends(buildChain(TEST_STEPS, at('1.0.0'), '2.0.0-alpha.1'))).toEqual([
      'test-a-2.0.0',
      '2.0.0-alpha.1',
    ])
  })

  it('takes a --to that is a prerelease of a later patch: the steps up to the one before it', () => {
    expect(ends(buildChain(TEST_STEPS, at('1.0.0'), '2.0.1-alpha.0'))).toEqual([
      'test-a-2.0.0',
      '2.0.1-alpha.0',
    ])
  })

  it('takes a --to between two steps: the steps up to the earlier one, ending on it', () => {
    expect(ends(buildChain(TEST_STEPS, at('1.0.0'), '2.5.0'))).toEqual(['test-a-2.0.0', '2.5.0'])
  })

  it('refuses a --to before the first step, or one that is no version', () => {
    expect(buildChain(TEST_STEPS, at('1.0.0'), '1.5.0')).toEqual({
      code: 1,
      message:
        'migrate cannot move an app to 1.5.0: it is before the first version migrate moves to. Versions it moves to: 2.0.0, 3.0.0.',
    })
    expect(buildChain(TEST_STEPS, at('1.0.0'), 'latest')).toEqual({
      code: 1,
      message:
        'migrate cannot read the version latest: give one exact version, as 0.3.0 or 0.3.0-alpha.1.',
    })
  })

  it('has nothing to do for an app that has taken every step on the way to a later --to: only its range moves, by hand', () => {
    expect(buildChain(TEST_STEPS, at('3.0.0'), '3.1.0')).toEqual({
      code: 0,
      message:
        'Already on @test/a 3.0.0, which has taken every step on the way to 3.1.0: migrate has nothing to do. Set @test/a, and the packages released with it, to ^3.1.0 and install.',
    })
    expect(buildChain(TEST_STEPS, at('3.0.0-alpha.2'), '3.0.1')).toMatchObject({
      code: 0,
      message: expect.stringContaining('a prerelease of 3.0.0'),
    })
  })

  it('makes the last step end on the target, with the packages of its scope at its version following in their style', () => {
    expect(targetSteps(TEST_STEPS)).toEqual(TEST_STEPS)
    expect(targetSteps(TEST_STEPS, '3.0.0')).toEqual(TEST_STEPS)
    expect(targetSteps(TEST_STEPS, '1.0.0')).toEqual(TEST_STEPS)
    expect(targetSteps(TEST_STEPS, 'latest')).toEqual(TEST_STEPS)
    const app = {
      packageJson: {},
      packageManager: { name: 'npm', isYarnBerry: false },
      readFile: () => undefined,
      listFiles: () => [],
    } as const
    const family = (target: string) =>
      targetSteps([STEP_FAMILY_STYLES], target)[0]
        .plan(app)
        .map((change) =>
          change.kind === 'dependency' && change.action !== 'remove' ? change.range : change.kind
        )
    expect(family('4.1.0')).toEqual(['4.1.0', '~4.1.0', '^4.1.0', '^1.0.0', 'dependency'])
    expect(family('4.1.0-alpha.1')).toEqual([
      '4.1.0-alpha.1',
      '4.1.0-alpha.1',
      '4.1.0-alpha.1',
      '^1.0.0',
      'dependency',
    ])
  })

  it('has no step to take for an app on a prerelease of the target: only its range moves, by hand', () => {
    expect(buildChain(TEST_STEPS, at('3.0.0-alpha.4'))).toEqual({
      code: 0,
      message:
        'Already on @test/a 3.0.0-alpha.4, a prerelease of 3.0.0: migrate has nothing to do. Set @test/a, and the packages released with it, to ^3.0.0 and install.',
    })
  })

  it('starts a family step from any of its packages, and is there once the app is on one at the target', () => {
    const steps = [...TEST_STEPS, STEP_FAMILY]
    expect(ids(buildChain(steps, at('3.1.0', '@test/b')))).toEqual(['test-family-4.0.0'])
    expect(ids(buildChain(steps, at('1.0.0')))).toEqual([
      'test-a-2.0.0',
      'test-a-3.0.0',
      'test-family-4.0.0',
    ])
    expect(buildChain(steps, at('4.0.0', '@test/c'))).toEqual({
      code: 0,
      message: 'Already on @test/c 4.0.0: migrate has nothing to do.',
    })
    expect(buildChain(steps, at('4.0.0-alpha.1', '@test/b'))).toMatchObject({
      code: 0,
      message: expect.stringContaining('Already on @test/b 4.0.0-alpha.1, a prerelease of 4.0.0'),
    })
    expect(buildChain([STEP_FAMILY], at('2.0.0', '@test/c'))).toEqual({
      code: 1,
      message:
        'migrate has no step for @test/c 2.0.0. It moves apps on: @test/a 3.x, @test/b 3.x, @test/c 3.x. Move the app to one of those by hand first, then run migrate again.',
    })
  })

  it('does not take a step twice', () => {
    const loop: MigrationStep = {
      ...STEP_TWO,
      id: 'loop',
      from: { package: '@test/a', range: 'x' },
      to: { package: '@test/a', version: '1.5.0' },
    }
    expect(ids(buildChain([loop, STEP_THREE], at('1.0.0'), '3.0.0'))).toMatchObject({ code: 1 })
  })
})
