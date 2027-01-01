// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { MARKER } from '../templates/templates'
import { createLibraryAddCommand, findCodeFolder, wrapProviders } from './planAdd'
import { RECIPES } from './recipes'

const PROVIDER = RECIPES['redux-toolkit'].provider!

describe('createLibraryAddCommand', () => {
  const specs = ['msw@^3.0.0']

  it('adds to devDependencies with the flag of each package manager', () => {
    expect(createLibraryAddCommand({ name: 'npm', isYarnBerry: false }, specs, true).args).toEqual([
      'install',
      '--save-dev',
      'msw@^3.0.0',
      '--ignore-scripts',
    ])
    expect(createLibraryAddCommand({ name: 'pnpm', isYarnBerry: false }, specs, true).args).toEqual(
      ['add', '--save-dev', 'msw@^3.0.0', '--ignore-scripts']
    )
    expect(createLibraryAddCommand({ name: 'bun', isYarnBerry: false }, specs, true).args).toEqual([
      'add',
      '--dev',
      'msw@^3.0.0',
      '--ignore-scripts',
    ])
  })

  it('runs no scripts in Yarn 2 and later through its setting, which takes no flag', () => {
    expect(createLibraryAddCommand({ name: 'yarn', isYarnBerry: true }, specs, true)).toEqual({
      command: 'yarn',
      args: ['add', '--dev', 'msw@^3.0.0'],
      env: { YARN_ENABLE_SCRIPTS: 'false' },
    })
    expect(
      createLibraryAddCommand({ name: 'yarn', isYarnBerry: false }, specs, false).args
    ).toEqual(['add', 'msw@^3.0.0', '--ignore-scripts'])
  })
})

describe('wrapProviders', () => {
  it('edits only the Providers init writes, in their standard shape', () => {
    const own = 'export function Providers({ children }) {\n  return children\n}\n'
    expect(wrapProviders(own, PROVIDER, '../state/store')).toBeUndefined()
    // init's first line, and no import to put the provider's after.
    const noImports = `${MARKER}\nexport const Providers = ({ children }) => wrap(children)\n`
    expect(wrapProviders(noImports, PROVIDER, '../state/store')).toBeUndefined()
  })
})

describe('findCodeFolder', () => {
  it("is the folder above init's theme folder", () => {
    expect(findCodeFolder('src/theme/Providers.ts')).toBe('src/')
    expect(findCodeFolder('theme/Providers.js')).toBe('')
  })
})
