// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { createTestApp } from '../testApp'
import { buildChain } from './chain'
import { detectAppVersion, detectStart, listPackages } from './detectVersion'
import type { MigrationStep } from './step'
import { STEP_FAMILY } from './testSteps'

const PACKAGES = ['@test/a', '@test/b']
const installed = (name: string, version: string) => ({
  [`node_modules/${name}/package.json`]: JSON.stringify({ name, version }),
})

describe('detectAppVersion', () => {
  it('reads the installed version', () => {
    const root = createTestApp(installed('@test/a', '1.4.0'))
    expect(detectAppVersion(root, { dependencies: { '@test/a': '^1.2.0' } }, PACKAGES)).toEqual({
      package: '@test/a',
      version: '1.4.0',
    })
  })

  it('takes the declared range when the install is behind it: the app was moved, not installed', () => {
    const root = createTestApp(installed('@test/a', '1.0.0'))
    expect(detectAppVersion(root, { devDependencies: { '@test/a': '^1.2.0' } }, PACKAGES)).toEqual({
      package: '@test/a',
      version: '1.2.0',
    })
  })

  it('says to install first when node_modules holds a later line of releases than package.json asks for', () => {
    const root = createTestApp({
      ...installed('@test/a', '0.4.0-alpha.2'),
      'pnpm-lock.yaml': '',
    })
    expect(detectAppVersion(root, { dependencies: { '@test/a': '^0.3.0' } }, PACKAGES)).toBe(
      'package.json asks for @test/a ^0.3.0, but node_modules holds 0.4.0-alpha.2: migrate moves the app from what package.json says, and the install is not that. Run your install (pnpm install) first, then run migrate again.'
    )
    // A later version on the same line agrees: below 1.0, the same minor.
    expect(
      detectAppVersion(root, { dependencies: { '@test/a': '^0.4.0-alpha.1' } }, PACKAGES)
    ).toEqual({
      package: '@test/a',
      version: '0.4.0-alpha.2',
    })
  })

  it('takes the installed version when the range names none', () => {
    const root = createTestApp(installed('@test/a', '1.4.0'))
    expect(detectAppVersion(root, { dependencies: { '@test/a': 'latest' } }, PACKAGES)).toEqual({
      package: '@test/a',
      version: '1.4.0',
    })
  })

  it('falls back to the lowest version of the range, with a note, when nothing is installed', () => {
    const root = createTestApp()
    expect(detectAppVersion(root, { dependencies: { '@test/a': '~1.2.3' } }, PACKAGES)).toEqual({
      package: '@test/a',
      version: '1.2.3',
      note: '@test/a is not installed here, so its version is the lowest ~1.2.3 allows.',
    })
  })

  it('prefers the package earlier in the list, the newest', () => {
    const root = createTestApp()
    const dependencies = { '@test/a': '^1.0.0', '@test/b': '^2.0.0' }
    expect(detectAppVersion(root, { dependencies }, PACKAGES)).toMatchObject({ package: '@test/a' })
    expect(detectAppVersion(root, { dependencies }, ['@test/b'])).toMatchObject({
      package: '@test/b',
    })
  })

  it('says why when it finds no package, or no version', () => {
    const root = createTestApp()
    expect(detectAppVersion(root, {}, PACKAGES)).toBe(
      'migrate found none of @test/a, @test/b in package.json. Run it in the folder of the app to move.'
    )
    expect(detectAppVersion(root, { dependencies: { '@test/a': 'workspace:*' } }, PACKAGES)).toBe(
      'migrate cannot tell which version of @test/a this app is on: package.json says "workspace:*". Install it, or give it a version, and run migrate again.'
    )
  })
})

// Two steps, as the family's: @test/z 1.x is renamed @test/a 3.0.0, then the family of @test/a,
// @test/b and @test/c 3.x moves to 4.0.0 in place.
const RENAME: MigrationStep = {
  id: 'test-a-3.0.0',
  from: { package: '@test/z', range: '1.x' },
  to: { package: '@test/a', version: '3.0.0' },
  summary: 'z is a',
  plan: () => [],
}
const STEPS = [STEP_FAMILY, RENAME]

describe('listPackages', () => {
  it('lists the packages the steps start from or end on, the newest first, once each', () => {
    expect(listPackages(STEPS)).toEqual(['@test/a', '@test/b', '@test/c', '@test/z'])
  })
})

describe('detectStart', () => {
  const start = (dependencies: Record<string, string>) =>
    detectStart(createTestApp(), { dependencies }, STEPS)

  it('starts from the oldest step an app on several versions matches, and takes every step from there', () => {
    const detected = start({ '@test/b': '^3.1.0', '@test/z': '^1.2.0' })
    expect(detected).toMatchObject({ package: '@test/z', version: '1.2.0' })
    const chain = buildChain(STEPS, detected as { package: string; version: string })
    expect('chain' in chain && chain.chain.map(({ id }) => id)).toEqual([
      'test-a-3.0.0',
      'test-family-4.0.0',
    ])
  })

  it("tries a step's packages in its own order", () => {
    expect(start({ '@test/c': '^3.0.0', '@test/b': '^3.2.0' })).toMatchObject({
      package: '@test/b',
      version: '3.2.0',
    })
  })

  it('passes over a step the app took: it lists the package the step ends on, at its version or later', () => {
    // The rename kept @test/z, which a file still reads.
    expect(start({ '@test/z': '^1.2.0', '@test/a': '^3.0.0' })).toMatchObject({
      package: '@test/a',
      version: '3.0.0',
    })
    // An app on @test/a 2.x has not taken it.
    expect(start({ '@test/z': '^1.2.0', '@test/a': '^2.0.0' })).toMatchObject({
      package: '@test/z',
    })
  })

  it("asks a step the app looks to have taken whether it is still to take, from the app's files", () => {
    // The rename is still to take while a file imports @test/z, whatever package.json lists.
    const pending: MigrationStep = {
      ...RENAME,
      isPending: (app) => app.listFiles().some((path) => app.readFile(path)!.includes('@test/z')),
    }
    const dependencies = { '@test/z': '^1.2.0', '@test/a': '^3.0.0' }
    const startOver = (files: Record<string, string>) =>
      detectStart(createTestApp(files), { dependencies }, [STEP_FAMILY, pending])
    expect(startOver({ 'src/a.ts': "import { z } from '@test/z'\n" })).toMatchObject({
      package: '@test/z',
      version: '1.2.0',
    })
    expect(startOver({ 'src/a.ts': "import { a } from '@test/a'\n" })).toMatchObject({
      package: '@test/a',
      version: '3.0.0',
    })
    // Only the app's own files: none that git ignores.
    expect(
      startOver({ '.gitignore': 'old/\n', 'old/a.ts': "import { z } from '@test/z'\n" })
    ).toMatchObject({ package: '@test/a' })
  })

  it('stops on any package of the steps whose install is ahead of package.json, before choosing a step', () => {
    const root = createTestApp(installed('@test/b', '4.0.0'))
    expect(
      detectStart(root, { dependencies: { '@test/z': '^1.0.0', '@test/b': '^3.0.0' } }, STEPS)
    ).toBe(
      'package.json asks for @test/b ^3.0.0, but node_modules holds 4.0.0: migrate moves the app from what package.json says, and the install is not that. Run your install (npm install) first, then run migrate again.'
    )
  })

  it('falls back to the newest package the app lists when no step starts from it', () => {
    expect(start({ '@test/z': '^1.0.0', '@test/c': '^4.0.0', '@test/a': '^4.1.0' })).toMatchObject({
      package: '@test/a',
      version: '4.1.0',
    })
    expect(start({ '@test/z': '^0.5.0', '@test/c': '^2.0.0' })).toMatchObject({
      package: '@test/c',
      version: '2.0.0',
    })
    expect(start({ '@test/z': 'workspace:*', '@test/b': '^3.0.0' })).toMatchObject({
      package: '@test/b',
    })
    expect(start({})).toBe(
      'migrate found none of @test/a, @test/b, @test/c, @test/z in package.json. Run it in the folder of the app to move.'
    )
  })
})
