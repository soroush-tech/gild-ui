// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { MARKER } from '../templates/templates'
import { VITE_ROOT } from '../testApp'
import {
  createInstallAllCommand,
  createInstallCommand,
  isPlanEmpty,
  planInit,
  type InitFacts,
} from './planInit'

function createFacts(
  overrides: Partial<InitFacts> = {},
  files: Record<string, string> = {}
): InitFacts {
  return {
    isTypeScript: true,
    hasSrcFolder: true,
    root: { path: 'src/main.tsx', source: VITE_ROOT },
    rootCandidates: ['src/main.tsx'],
    hasDesignSystem: false,
    needsParcelPackageExports: false,
    packageManager: { name: 'pnpm', isYarnBerry: false },
    version: '0.1.0',
    scheme: 'light',
    readFile: (path) => files[path],
    ...overrides,
  }
}

describe('planInit', () => {
  it('creates the theme and the providers, wraps the root, and installs the package', () => {
    const plan = planInit(createFacts())
    expect(plan.creates.map((file) => file.path)).toEqual([
      'src/theme/themes.ts',
      'src/theme/Providers.ts',
      'src/theme/setup.ts',
    ])
    // The app imports its own files with `.tsx`, so the new imports carry `.ts`.
    expect(plan.creates[1].content).toContain("import themes from './themes.ts'")
    expect(plan.creates[2].content).toContain("import themes from './themes.ts'")
    expect(plan.creates[2].content).toContain('configure({ serverTheme: themes.light })')
    expect(plan.edits).toEqual([
      expect.objectContaining({ path: 'src/main.tsx', before: VITE_ROOT }),
    ])
    expect(plan.edits[0].after).toContain("import { Providers } from './theme/Providers.ts'")
    // The root calls setup() before anything renders.
    expect(plan.edits[0].after).toContain("import { setup } from './theme/setup.ts'")
    expect(plan.edits[0].after).toMatch(/\n\nsetup\(\)\n/)
    expect(plan.install).toEqual({
      command: 'pnpm',
      args: ['add', '@gild-ui/react@^0.1.0', '@gild-ui/core@^0.1.0', '--ignore-scripts'],
      env: {},
    })
    expect(plan.skips).toEqual([])
    expect(plan.manual).toEqual([])
    expect(isPlanEmpty(plan)).toBe(false)
  })

  it('writes JavaScript files in a JavaScript app', () => {
    const plan = planInit(
      createFacts({
        isTypeScript: false,
        root: { path: 'src/index.js', source: 'root.render(<App />)' },
      })
    )
    expect(plan.creates.map((file) => file.path)).toEqual([
      'src/theme/themes.js',
      'src/theme/Providers.js',
      'src/theme/setup.js',
    ])
    expect(plan.edits[0].after).toContain("import { Providers } from './theme/Providers'")
    expect(plan.edits[0].after).toContain("import { setup } from './theme/setup'")
  })

  it('puts the theme folder next to the root in an app with no src folder', () => {
    const plan = planInit(
      createFacts({
        hasSrcFolder: false,
        root: { path: 'index.jsx', source: 'root.render(<App />)' },
      })
    )
    expect(plan.creates.map((file) => file.path)).toEqual([
      'theme/themes.ts',
      'theme/Providers.ts',
      'theme/setup.ts',
    ])
  })

  it('changes nothing on a second run: it finds its own files by their marker', () => {
    const wrapped = planInit(createFacts()).edits[0].after
    const plan = planInit(
      createFacts(
        { root: { path: 'src/main.tsx', source: wrapped }, hasDesignSystem: true },
        {
          'src/theme/themes.ts': `${MARKER} edited by the developer`,
          'src/theme/Providers.ts': `${MARKER}`,
          'src/theme/setup.ts': `${MARKER}`,
        }
      )
    )
    expect(plan).toEqual({ creates: [], edits: [], skips: [], manual: [], install: undefined })
    expect(isPlanEmpty(plan)).toBe(true)
  })

  it('still finds the files an earlier release wrote, under the former package name', () => {
    const wrapped = planInit(createFacts()).edits[0].after
    const plan = planInit(
      createFacts(
        { root: { path: 'src/main.tsx', source: wrapped }, hasDesignSystem: true },
        {
          'src/theme/themes.ts': '// Set up by @soroush.tech/design-system init. Your themes',
          'src/theme/Providers.ts': '// Set up by @soroush.tech/design-system init. The app',
          'src/theme/setup.ts': '// Set up by @soroush.tech/design-system init. Configures',
        }
      )
    )
    expect(isPlanEmpty(plan)).toBe(true)
  })

  it('finds its import in double quotes too', () => {
    const source = `import { Providers } from "./theme/Providers.ts"\nimport { setup } from "./theme/setup.ts"\n${VITE_ROOT}`
    const plan = planInit(createFacts({ root: { path: 'src/main.tsx', source } }))
    expect(plan.edits).toEqual([])
  })

  it('never overwrites an existing theme, and does not build on one it did not write', () => {
    const plan = planInit(createFacts({}, { 'src/theme/themes.ts': 'export const light = {}' }))
    expect(plan.creates).toEqual([])
    expect(plan.edits).toEqual([])
    expect(plan.skips).toEqual([
      { path: 'src/theme/themes.ts', reason: 'exists, and init did not write it' },
      {
        path: 'src/theme/Providers.ts',
        reason: 'would read src/theme/themes.ts, which init did not write',
      },
      {
        path: 'src/theme/setup.ts',
        reason: 'would read src/theme/themes.ts, which init did not write',
      },
    ])
    expect(plan.manual).toEqual([
      'Set up the theme by hand: https://gild-ui.soroush.design/react/installation/',
    ])
    // The package is still installed.
    expect(plan.install).toBeDefined()
  })

  it('never overwrites existing providers', () => {
    const plan = planInit(createFacts({}, { 'src/theme/Providers.ts': 'export {}' }))
    expect(plan.creates.map((file) => file.path)).toEqual([
      'src/theme/themes.ts',
      'src/theme/setup.ts',
    ])
    expect(plan.skips).toEqual([
      { path: 'src/theme/Providers.ts', reason: 'exists, and init did not write it' },
    ])
    expect(plan.edits).toEqual([])
  })

  it('never overwrites an existing setup module, and does not call it', () => {
    const plan = planInit(createFacts({}, { 'src/theme/setup.ts': 'export {}' }))
    expect(plan.creates.map((file) => file.path)).toEqual([
      'src/theme/themes.ts',
      'src/theme/Providers.ts',
    ])
    expect(plan.skips).toEqual([
      { path: 'src/theme/setup.ts', reason: 'exists, and init did not write it' },
    ])
    expect(plan.edits[0].after).not.toContain('setup()')
  })

  it('wraps what the root renders, even when it is not JSX, in a file that can hold JSX', () => {
    const plan = planInit(
      createFacts({ root: { path: 'src/main.tsx', source: 'root.render(app)' } })
    )
    expect(plan.edits[0].after).toContain('root.render(<Providers>{app}</Providers>)')
    expect(plan.manual).toEqual([])
  })

  it('leaves a root that is not the standard shape alone, and says what to add', () => {
    const plan = planInit(
      createFacts({ root: { path: 'src/main.ts', source: 'root.render(createElement(App))' } })
    )
    expect(plan.edits).toEqual([])
    expect(plan.manual).toEqual([
      "src/main.ts is not the standard shape, so init leaves it as it is. Add import { Providers } from './theme/Providers' to it, import { setup } from './theme/setup' and call setup() before anything renders, and wrap the tree it renders: render(<Providers><App /></Providers>).",
    ])
  })

  it('does not ask for a call of a setup module that is not its own', () => {
    const plan = planInit(
      createFacts(
        { root: { path: 'src/main.ts', source: 'root.render(createElement(App))' } },
        { 'src/theme/setup.ts': 'export {}' }
      )
    )
    expect(plan.manual).toEqual([
      "src/main.ts is not the standard shape, so init leaves it as it is. Add import { Providers } from './theme/Providers' to it, and wrap the tree it renders: render(<Providers><App /></Providers>).",
    ])
  })

  it('says what to add when it finds no root, or more than one', () => {
    const none = planInit(createFacts({ root: undefined, rootCandidates: [] }))
    expect(none.creates).toHaveLength(3)
    expect(none.manual[0]).toMatch(/^init found no file that calls createRoot/)
    expect(none.manual[0]).toContain('import { Providers } from src/theme/Providers.ts')
    const several = planInit(
      createFacts({ root: undefined, rootCandidates: ['src/a.tsx', 'src/b.tsx'] })
    )
    expect(several.manual[0]).toMatch(
      /^init found more than one root \(src\/a\.tsx, src\/b\.tsx\) and edits none\./
    )
  })
})

it('asks a Parcel app to read package exports, and edits no bundler config', () => {
  const plan = planInit(createFacts({ needsParcelPackageExports: true }))
  expect(plan.manual).toEqual([
    'Parcel finds @gild-ui/core/theme and the subpaths of @gild-ui/react only once it reads package exports. Add to package.json: "@parcel/resolver-default": { "packageExports": true }',
  ])
  expect(plan.edits.map((edit) => edit.path)).toEqual(['src/main.tsx'])
})

describe('createInstallCommand', () => {
  it("uses the app's package manager and runs no scripts", () => {
    expect(createInstallCommand({ name: 'npm', isYarnBerry: false }, '0.1.0')).toEqual({
      command: 'npm',
      args: ['install', '@gild-ui/react@^0.1.0', '@gild-ui/core@^0.1.0', '--ignore-scripts'],
      env: {},
    })
    expect(createInstallCommand({ name: 'yarn', isYarnBerry: false }, '0.1.0').args).toEqual([
      'add',
      '@gild-ui/react@^0.1.0',
      '@gild-ui/core@^0.1.0',
      '--ignore-scripts',
    ])
    expect(createInstallCommand({ name: 'bun', isYarnBerry: false }, '0.1.0').command).toBe('bun')
  })

  it('turns scripts off for Yarn 2 and later through its setting, which takes no flag', () => {
    expect(createInstallCommand({ name: 'yarn', isYarnBerry: true }, '0.1.0')).toEqual({
      command: 'yarn',
      args: ['add', '@gild-ui/react@^0.1.0', '@gild-ui/core@^0.1.0'],
      env: { YARN_ENABLE_SCRIPTS: 'false' },
    })
  })

  it('pins a prerelease exactly', () => {
    expect(createInstallCommand({ name: 'npm', isYarnBerry: false }, '0.1.0-alpha.1').args[1]).toBe(
      '@gild-ui/react@0.1.0-alpha.1'
    )
  })
})

describe('planInit for an app of the web and React Native', () => {
  const hybrid = (overrides: Partial<InitFacts> = {}, files: Record<string, string> = {}) =>
    createFacts(
      {
        hasSrcFolder: false,
        root: undefined,
        rootCandidates: [],
        hybrid: { hasSvg: false },
        ...overrides,
      },
      files
    )

  it('writes the files of the hybrid package in theme/, leaves the entry to the developer, and installs it', () => {
    const plan = planInit(hybrid())
    expect(plan.creates.map((file) => file.path)).toEqual([
      'theme/themes.ts',
      'theme/Providers.ts',
      'theme/setup.ts',
    ])
    expect(plan.creates[0].content).toContain(
      "import type { ThemeComponents } from '@gild-ui/react-hybrid'"
    )
    expect(plan.creates[1].content).toContain('createElement(PortalHost, null, children)')
    expect(plan.creates[1].content).toContain("import themes from './themes'")
    expect(plan.creates[2].content).toContain(
      "import { configure } from '@gild-ui/react-hybrid/engine'"
    )
    expect(plan.creates[2].content).toContain('configure({ serverTheme: themes.light })')
    expect(plan.edits).toEqual([])
    expect(plan.manual).toEqual([
      expect.stringMatching(/^Call setup\(\) before anything renders, .*theme\/setup\.ts\.$/),
      expect.stringMatching(
        /^Wrap what the root component renders in <Providers> .*theme\/Providers\.ts/
      ),
      expect.stringMatching(/^On a phone, the vector shapes .*npx expo install react-native-svg/),
    ])
    expect(plan.install).toEqual({
      command: 'pnpm',
      args: ['add', '@gild-ui/react-hybrid@^0.1.0', '@gild-ui/core@^0.1.0', '--ignore-scripts'],
      env: {},
    })
  })

  it('writes in src/theme when the app has src, and leaves out what the app has', () => {
    const plan = planInit(
      hybrid({ hasSrcFolder: true, hasDesignSystem: true, hybrid: { hasSvg: true } })
    )
    expect(plan.creates.map((file) => file.path)).toEqual([
      'src/theme/themes.ts',
      'src/theme/Providers.ts',
      'src/theme/setup.ts',
    ])
    expect(plan.manual).toHaveLength(2)
    expect(plan.install).toBeUndefined()
  })

  it('names only the lines of the files it writes now, and nothing on a second run', () => {
    const ours = `${MARKER} ours`
    const setupOnly = planInit(
      hybrid({ hybrid: { hasSvg: true } }, { 'theme/themes.ts': ours, 'theme/setup.ts': ours })
    )
    expect(setupOnly.creates.map((file) => file.path)).toEqual(['theme/Providers.ts'])
    expect(setupOnly.manual).toEqual([expect.stringMatching(/^Wrap what the root component/)])
    const done = planInit(
      hybrid(
        { hasDesignSystem: true, hybrid: { hasSvg: true } },
        { 'theme/themes.ts': ours, 'theme/Providers.ts': ours, 'theme/setup.ts': ours }
      )
    )
    expect(done.manual).toEqual([])
    expect(isPlanEmpty(done)).toBe(true)
  })

  it('leaves the theme to the developer when the themes are theirs', () => {
    const plan = planInit(hybrid({ hybrid: { hasSvg: true } }, { 'theme/themes.ts': 'export {}' }))
    expect(plan.creates).toEqual([])
    expect(plan.manual).toEqual([
      'Set up the theme by hand: https://gild-ui.soroush.design/react-hybrid/',
    ])
  })
})

describe('createInstallAllCommand', () => {
  it("installs what package.json lists with the app's package manager, running no scripts", () => {
    expect(createInstallAllCommand({ name: 'npm', isYarnBerry: false })).toEqual({
      command: 'npm',
      args: ['install', '--ignore-scripts'],
      env: {},
    })
    expect(createInstallAllCommand({ name: 'pnpm', isYarnBerry: false }).args).toEqual([
      'install',
      '--ignore-scripts',
    ])
    expect(createInstallAllCommand({ name: 'yarn', isYarnBerry: true })).toEqual({
      command: 'yarn',
      args: ['install'],
      env: { YARN_ENABLE_SCRIPTS: 'false' },
    })
  })
})
