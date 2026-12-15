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
    expect(buildChain(TEST_STEPS, at('3.0.0'), '2.0.0')).toMatchObject({ code: 0 })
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

  it('refuses a --to that no step ends at, naming the versions it has', () => {
    expect(buildChain(TEST_STEPS, at('1.0.0'), '2.5.0')).toEqual({
      code: 1,
      message: 'migrate has no step that ends at 2.5.0. Versions it moves to: 2.0.0, 3.0.0.',
    })
  })

  it('ends at a --to that is a prerelease of the version a step ends on', () => {
    const steps = targetSteps(TEST_STEPS, '3.0.0-alpha.4')
    const result = buildChain(steps, at('1.2.0'), '3.0.0-alpha.4')
    expect(ids(result)).toEqual(['test-a-2.0.0', 'test-a-3.0.0'])
    expect('chain' in result && result.chain.at(-1)!.to).toEqual(at('3.0.0-alpha.4'))
    expect(buildChain(steps, at('3.0.0-alpha.4'), '3.0.0-alpha.4')).toMatchObject({ code: 0 })
    expect(
      buildChain(targetSteps(TEST_STEPS, '2.5.0-alpha.1'), at('1.0.0'), '2.5.0-alpha.1')
    ).toEqual({
      code: 1,
      message:
        'migrate has no step that ends at 2.5.0-alpha.1. Versions it moves to: 2.0.0, 3.0.0.',
    })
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
