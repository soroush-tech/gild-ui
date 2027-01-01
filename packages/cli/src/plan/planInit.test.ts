// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { MARKER } from '../templates/templates'
import { NEXT_LAYOUT, VITE_ROOT } from '../testApp'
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
    // The setup module configures the engine as it loads, and the root imports it before the rest.
    expect(plan.creates[2].content.endsWith('\n\nsetup()\n')).toBe(true)
    expect(plan.edits[0].after.startsWith("import './theme/setup.ts'\nimport")).toBe(true)
    expect(plan.edits[0].after).not.toContain('import { setup }')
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
    expect(plan.edits[0].after).toBe(
      "import './theme/setup'\nimport { Providers } from './theme/Providers'\nroot.render(<Providers><App /></Providers>)"
    )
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
    const first = planInit(createFacts())
    const plan = planInit(
      createFacts(
        { root: { path: 'src/main.tsx', source: first.edits[0].after }, hasDesignSystem: true },
        {
          'src/theme/themes.ts': `${MARKER} edited by the developer`,
          'src/theme/Providers.ts': `${MARKER}`,
          'src/theme/setup.ts': first.creates[2].content,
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
    const source = `import "./theme/setup.ts"\nimport { Providers } from "./theme/Providers.ts"\n${VITE_ROOT}`
    const plan = planInit(createFacts({ root: { path: 'src/main.tsx', source } }))
    expect(plan.edits).toEqual([])
    expect(plan.manual).toEqual([])
  })

  it('leaves an app an earlier init set up as it is, with notes on moving to the setup module imported first', () => {
    const root = `import { Providers } from './theme/Providers.ts'\nimport { setup } from './theme/setup.ts'\n\nsetup()\n${VITE_ROOT}`
    const plan = planInit(
      createFacts(
        { root: { path: 'src/main.tsx', source: root }, hasDesignSystem: true },
        {
          'src/theme/themes.ts': MARKER,
          'src/theme/Providers.ts': MARKER,
          'src/theme/setup.ts': `${MARKER}\nexport function setup(): void {\n  configure({})\n}\n`,
        }
      )
    )
    expect(isPlanEmpty(plan)).toBe(true)
    expect(plan.edits).toEqual([])
    expect(plan.manual).toEqual([
      expect.stringMatching(
        /^src\/theme\/setup\.ts was written by an earlier init, and only exports setup\(\).* add setup\(\) at the end of src\/theme\/setup\.ts/
      ),
      expect.stringMatching(/^src\/main\.tsx imports \.\/theme\/setup\.ts below other imports/),
    ])
  })

  it("says when package.json's sideEffects would let a bundler drop the import of the setup module", () => {
    const facts = (sideEffects: unknown) =>
      createFacts({}, { 'package.json': JSON.stringify({ sideEffects }) })
    expect(planInit(facts(false)).manual).toEqual([
      'package.json says "sideEffects": false, so a bundler drops an import that only runs a module, as the entries import src/theme/setup.ts: list it there instead, "sideEffects": ["./src/theme/setup.ts"].',
    ])
    expect(planInit(facts(['*.css'])).manual).toEqual([
      expect.stringMatching(
        /^package\.json lists the modules that have side effects \("sideEffects"\), and src\/theme\/setup\.ts is not named there/
      ),
    ])
    expect(planInit(facts(['./src/theme/setup.ts'])).manual).toEqual([])
    expect(planInit(facts(['src/theme/setup.ts'])).manual).toEqual([])
    expect(planInit(facts(true)).manual).toEqual([])
    const theirs = createFacts(
      {},
      { 'package.json': '{ "sideEffects": false }', 'src/theme/setup.ts': 'export {}' }
    )
    expect(planInit(theirs).manual).toEqual([])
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
      "src/main.ts is not the standard shape, so init leaves it as it is. Add import { Providers } from './theme/Providers' to it, make import './theme/setup' its first import, before any other (importing the setup module configures the engine before any module that styles), and wrap the tree it renders: render(<Providers><App /></Providers>).",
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
    expect(plan.creates[2].content.endsWith('\n\nsetup()\n')).toBe(true)
    expect(plan.edits).toEqual([])
    expect(plan.manual).toEqual([
      expect.stringMatching(
        /^Import theme\/setup\.ts first in the entry of the app .*before any other import/
      ),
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
    const ours = `${MARKER} ours\n\nsetup()\n`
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

describe('planInit for an app of Next.js', () => {
  const next = (
    overrides: Partial<InitFacts> = {},
    files: Record<string, string> = { 'app/layout.tsx': NEXT_LAYOUT },
    hasRegistry = false
  ) =>
    createFacts(
      {
        hasSrcFolder: false,
        root: undefined,
        rootCandidates: [],
        packageManager: { name: 'npm', isYarnBerry: false },
        next: {
          packageJson: { dependencies: { next: '16.5.3' } },
          files: Object.keys(files),
          hasRegistry,
        },
        ...overrides,
      },
      files
    )
  const ours = `${MARKER}\n`
  const setupOurs = `${MARKER}\n\nsetup()\n`

  it('writes the theme in theme/, wires the instrumentation, edits the root layout, and installs the registry too', () => {
    const plan = planInit(next())
    expect(plan.creates.map((file) => file.path)).toEqual([
      'theme/themes.ts',
      'theme/Providers.ts',
      'theme/setup.ts',
      'instrumentation.ts',
      'instrumentation-client.ts',
    ])
    expect(plan.creates[1].content).toContain("'use client'")
    expect(plan.creates[3].content).toContain("import { setup } from './theme/setup'")
    expect(plan.edits.map((edit) => edit.path)).toEqual(['app/layout.tsx'])
    expect(plan.edits[0].after.startsWith('import "../theme/setup";\nimport type')).toBe(true)
    expect(plan.edits[0].after).not.toContain('setup()')
    expect(plan.creates[4].content).toContain("\nimport './theme/setup'\n")
    expect(plan.edits[0].after).toContain('<Providers>{children}</Providers>')
    expect(plan.manual).toEqual([])
    expect(plan.install?.args).toEqual([
      'install',
      '@gild-ui/react@^0.1.0',
      '@gild-ui/core@^0.1.0',
      '@gild-ui/next@^0.1.0',
      '--ignore-scripts',
    ])
  })

  it('edits the instrumentation an app has, and writes JavaScript in an app with no tsconfig.json', () => {
    const plan = planInit(
      next(
        { isTypeScript: false },
        {
          'src/app/layout.jsx': NEXT_LAYOUT,
          'src/instrumentation.js': 'export function register() {\n}\n',
          'src/instrumentation-client.js': "import './analytics'\n",
        }
      )
    )
    expect(plan.creates.map((file) => file.path)).toEqual([
      'src/theme/themes.js',
      'src/theme/Providers.js',
      'src/theme/setup.js',
    ])
    expect(plan.edits.map((edit) => edit.path)).toEqual([
      'src/instrumentation.js',
      'src/instrumentation-client.js',
      'src/app/layout.jsx',
    ])
  })

  it('installs only the registry in an app that has Gild UI, and nothing once it has both', () => {
    expect(planInit(next({ hasDesignSystem: true })).install?.args).toEqual([
      'install',
      '@gild-ui/next@^0.1.0',
      '--ignore-scripts',
    ])
    const files = {
      'app/layout.tsx': planInit(next()).edits[0].after,
      'theme/themes.ts': ours,
      'theme/Providers.ts': ours,
      'theme/setup.ts': setupOurs,
      'instrumentation.ts': "import { setup } from './theme/setup'\n",
      'instrumentation-client.ts': "import './theme/setup'\n",
    }
    const done = planInit(next({ hasDesignSystem: true }, files, true))
    expect(isPlanEmpty(done)).toBe(true)
    expect(done.manual).toEqual([])
  })

  it('leaves a root layout an earlier init wired below its imports as it is, with a note', () => {
    const layout = planInit(next())
      .edits[0].after.replace('import "../theme/setup";\n', '')
      .replace('\nexport', 'import { setup } from "../theme/setup";\n\nsetup();\n\nexport')
    const files = {
      'app/layout.tsx': layout,
      'theme/themes.ts': ours,
      'theme/Providers.ts': ours,
      'theme/setup.ts': setupOurs,
      'instrumentation.ts': "import { setup } from './theme/setup'\n",
      'instrumentation-client.ts': "import { setup } from './theme/setup'\n\nsetup()\n",
    }
    const done = planInit(next({ hasDesignSystem: true }, files, true))
    expect(isPlanEmpty(done)).toBe(true)
    expect(done.manual).toEqual([
      expect.stringMatching(/^app\/layout\.tsx imports \.\.\/theme\/setup below other imports/),
    ])
  })

  it('leaves a layout that is not the standard shape, or none, to the developer, with the lines to add', () => {
    const odd = planInit(next({}, { 'app/layout.tsx': '<html><body /></html>\n' }))
    expect(odd.edits).toEqual([])
    expect(odd.manual).toEqual([
      `app/layout.tsx is not the standard shape (one <html>, and one <body> that holds the page), so init leaves it as it is. In the root layout, the import of the setup module first:

import '../theme/setup'
import { StyleRegistry } from '@gild-ui/next'
import { ThemeScript } from '@gild-ui/react/ThemeScript'
import { Providers } from '../theme/Providers'

Put <ThemeScript names={['light', 'dark']} defaultTheme="light" /> in <head>, add suppressHydrationWarning to <html>, and wrap what <body> holds: <StyleRegistry><Providers>{children}</Providers></StyleRegistry>.`,
    ])
    expect(planInit(next({}, { 'app/page.tsx': '' })).manual[0]).toMatch(
      /^init found no root layout \(app\/layout\.tsx\)\./
    )
    const none = planInit(next({ isTypeScript: false }, { 'app/page.jsx': '' }))
    expect(none.manual).toEqual([
      expect.stringMatching(/^init found no root layout \(app\/layout\.jsx\)\./),
    ])
  })

  it('neither wires nor names a setup module that is not its own', () => {
    const plan = planInit(
      next({}, { 'app/layout.tsx': '<html><body /></html>\n', 'theme/setup.ts': 'export {}' })
    )
    expect(plan.creates.map((file) => file.path)).toEqual(['theme/themes.ts', 'theme/Providers.ts'])
    expect(plan.manual[0]).not.toContain('setup')
  })

  it('leaves the theme to the developer when the themes are theirs', () => {
    const plan = planInit(
      next({}, { 'app/layout.tsx': NEXT_LAYOUT, 'theme/themes.ts': 'export {}' })
    )
    expect(plan.edits).toEqual([])
    expect(plan.manual).toEqual([
      'Set up the theme by hand: https://gild-ui.soroush.design/react/next/',
    ])
  })

  it("names an app's own Content-Security-Policy, and an instrumentation it cannot edit, and edits neither", () => {
    const proxy = "headers.set('Content-Security-Policy', policy)\n"
    const plan = planInit(
      next(
        {},
        {
          'app/layout.tsx': NEXT_LAYOUT,
          'proxy.ts': proxy,
          'next.config.ts': 'export default {}\n',
          'instrumentation.ts': 'export const onRequestError = () => {}\n',
        }
      )
    )
    expect(plan.edits.map((edit) => edit.path)).toEqual(['app/layout.tsx'])
    expect(plan.manual).toEqual([
      expect.stringMatching(/^Call setup\(\) first in register\(\), in instrumentation\.ts/),
      'proxy.ts sets a Content-Security-Policy, which init leaves as it is. With a nonce in its style-src, give the engine the nonce of each request (setNonceSource of @gild-ui/react/engine) and pass it to ThemeScript in the root layout: https://gild-ui.soroush.design/react/next/',
    ])
    const config = planInit(
      next(
        {},
        { 'app/layout.tsx': NEXT_LAYOUT, 'next.config.mjs': "key: 'content-security-policy'" }
      )
    )
    expect(config.manual).toEqual([
      expect.stringMatching(/^next\.config\.mjs sets a Content-Security-Policy/),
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

describe('planInit for an app of Vike', () => {
  const VIKE_REACT_CONFIG =
    "import vikeReact from 'vike-react/config'\n\nexport default { extends: [vikeReact] }\n"
  const vike = (
    overrides: Partial<InitFacts> = {},
    files: Record<string, string> = { 'pages/+config.ts': VIKE_REACT_CONFIG },
    hasVikeReact = true
  ) =>
    createFacts(
      {
        hasSrcFolder: false,
        root: undefined,
        rootCandidates: [],
        packageManager: { name: 'npm', isYarnBerry: false },
        vike: {
          packageJson: { dependencies: { vike: '0.5.1', 'vike-react': '0.6.35' } },
          files: Object.keys(files),
          hasVikeReact,
        },
        ...overrides,
      },
      files
    )

  it('writes the theme in theme/, +onCreateGlobalContext, and the renderer of vike-react', () => {
    const plan = planInit(vike())
    expect(plan.creates.map((file) => file.path)).toEqual([
      'theme/themes.ts',
      'theme/Providers.ts',
      'theme/setup.ts',
      'pages/+onCreateGlobalContext.ts',
      'pages/+Wrapper.tsx',
      'pages/+headHtmlEnd.tsx',
    ])
    expect(plan.creates[1].content).not.toContain("'use client'")
    expect(plan.creates[3].content).toContain("import { setup } from '../theme/setup'")
    expect(plan.edits).toEqual([])
    expect(plan.manual).toEqual([])
    expect(plan.install?.args).toEqual([
      'install',
      '@gild-ui/react@^0.1.0',
      '@gild-ui/core@^0.1.0',
      '--ignore-scripts',
    ])
  })

  it('writes in src/theme of an app with src, edits its +onCreateGlobalContext, and installs nothing it has', () => {
    const plan = planInit(
      vike(
        { hasSrcFolder: true, hasDesignSystem: true },
        {
          'src/pages/+config.ts': VIKE_REACT_CONFIG,
          'src/pages/+onCreateGlobalContext.ts': 'export function onCreateGlobalContext() {\n}\n',
        }
      )
    )
    expect(plan.creates.map((file) => file.path)).toEqual([
      'src/theme/themes.ts',
      'src/theme/Providers.ts',
      'src/theme/setup.ts',
      'src/pages/+Wrapper.tsx',
      'src/pages/+headHtmlEnd.tsx',
    ])
    expect(plan.edits.map((edit) => edit.path)).toEqual(['src/pages/+onCreateGlobalContext.ts'])
    expect(plan.install).toBeUndefined()
  })

  it('prints the lines of render hooks of the app, and wires no setup it did not write', () => {
    const files = {
      'renderer/+onRenderHtml.tsx': 'export const onRenderHtml = () => ""\n',
      'theme/setup.ts': 'export function setup() {}\n',
    }
    const plan = planInit(vike({}, files, false))
    expect(plan.creates.map((file) => file.path)).toEqual(['theme/themes.ts', 'theme/Providers.ts'])
    expect(plan.skips).toEqual([
      { path: 'theme/setup.ts', reason: 'exists, and init did not write it' },
    ])
    expect(plan.manual).toEqual([
      expect.stringMatching(
        /^renderer\/\+onRenderHtml\.tsx render the page with the app's own code/
      ),
    ])
  })

  it("leaves the renderer to the developer when the theme is not init's", () => {
    const plan = planInit(
      vike({}, { 'pages/+config.ts': VIKE_REACT_CONFIG, 'theme/themes.ts': 'export default {}\n' })
    )
    expect(plan.creates).toEqual([])
    expect(plan.manual).toEqual([
      'Set up the theme by hand: https://gild-ui.soroush.design/react/installation/',
    ])
  })

  it('prints the lines of a +onCreateGlobalContext it cannot edit', () => {
    const plan = planInit(
      vike(
        {},
        {
          'pages/+config.ts': VIKE_REACT_CONFIG,
          'pages/+onCreateGlobalContext.server.ts': 'export function onCreateGlobalContext() {}\n',
        }
      )
    )
    expect(plan.manual).toEqual([
      expect.stringMatching(/^The engine is configured once for the whole program/),
    ])
  })

  it('has nothing to write on a second run', () => {
    const first = planInit(vike())
    const files = Object.fromEntries([
      ['pages/+config.ts', VIKE_REACT_CONFIG],
      ...first.creates.map((file) => [file.path, file.content]),
    ])
    expect(isPlanEmpty(planInit(vike({ hasDesignSystem: true }, files)))).toBe(true)
  })
})

describe('planInit for an app of vike-vue', () => {
  const CONFIG = "import vikeVue from 'vike-vue/config'\n\nexport default { extends: [vikeVue] }\n"
  const vikeVue = (
    overrides: Partial<InitFacts> = {},
    files: Record<string, string> = { 'pages/+config.ts': CONFIG }
  ) =>
    createFacts(
      {
        hasSrcFolder: false,
        root: undefined,
        rootCandidates: [],
        packageManager: { name: 'npm', isYarnBerry: false },
        vike: {
          packageJson: { dependencies: { vike: '0.5.1', 'vike-vue': '0.9.18', vue: '3.5.48' } },
          files: Object.keys(files),
          hasVikeReact: false,
          hasVikeVue: true,
        },
        ...overrides,
      },
      files
    )

  it('writes the Vue theme files, +onCreateGlobalContext and the renderer, and installs the Vue package', () => {
    const plan = planInit(vikeVue())
    expect(plan.creates.map((file) => file.path)).toEqual([
      'theme/themes.ts',
      'theme/Providers.vue',
      'theme/setup.ts',
      'theme/plugins.ts',
      'pages/+onCreateGlobalContext.ts',
      'pages/+Layout.vue',
      'pages/+headHtmlEnd.ts',
      'pages/+onCreateApp.ts',
    ])
    expect(plan.creates[0].content).toContain("import type { ThemeComponents } from '@gild-ui/vue'")
    expect(plan.creates[1].content).toContain("import themes from './themes'")
    expect(plan.creates[2].content).toContain("import { configure } from '@gild-ui/vue/engine'")
    expect(plan.manual).toEqual([])
    expect(plan.install?.args).toEqual([
      'install',
      '@gild-ui/vue@^0.1.0',
      '@gild-ui/core@^0.1.0',
      '--ignore-scripts',
    ])
  })

  it('has nothing to write on a second run, and installs nothing the app has', () => {
    const first = planInit(vikeVue())
    const files = Object.fromEntries([
      ['pages/+config.ts', CONFIG],
      ...first.creates.map((file) => [file.path, file.content]),
    ])
    expect(isPlanEmpty(planInit(vikeVue({ hasDesignSystem: true }, files)))).toBe(true)
  })

  it("skips a plugins module of the app's own, and then leaves the renderer to the developer", () => {
    const plan = planInit(
      vikeVue({}, { 'pages/+config.ts': CONFIG, 'theme/plugins.ts': 'export {}\n' })
    )
    expect(plan.skips).toEqual([
      { path: 'theme/plugins.ts', reason: 'exists, and init did not write it' },
    ])
    expect(plan.creates.map((file) => file.path)).toEqual([
      'theme/themes.ts',
      'theme/Providers.vue',
      'theme/setup.ts',
    ])
    expect(plan.manual).toEqual(['Set up the theme by hand: https://gild-ui.soroush.design/vue/'])
  })

  it('writes JavaScript in src/theme of an app with src', () => {
    const plan = planInit(
      vikeVue({ isTypeScript: false, hasSrcFolder: true }, { 'src/pages/+config.js': CONFIG })
    )
    expect(plan.creates.map((file) => file.path)).toEqual([
      'src/theme/themes.js',
      'src/theme/Providers.vue',
      'src/theme/setup.js',
      'src/theme/plugins.js',
      'src/pages/+onCreateGlobalContext.js',
      'src/pages/+Layout.vue',
      'src/pages/+headHtmlEnd.js',
      'src/pages/+onCreateApp.js',
    ])
  })

  it('prints the lines of a +onCreateGlobalContext it cannot edit', () => {
    const hook = 'export function onCreateGlobalContext() {}\n'
    const plan = planInit(
      vikeVue({}, { 'pages/+config.ts': CONFIG, 'pages/+onCreateGlobalContext.server.ts': hook })
    )
    expect(plan.manual).toEqual([
      expect.stringMatching(/^The engine is configured once for the whole program/),
    ])
  })

  it('renders without wiring a setup module it did not write', () => {
    const plan = planInit(
      vikeVue({}, { 'pages/+config.ts': CONFIG, 'theme/setup.ts': 'export function setup() {}\n' })
    )
    expect(plan.creates.map((file) => file.path)).not.toContain('pages/+onCreateGlobalContext.ts')
    expect(plan.creates.map((file) => file.path)).toContain('pages/+headHtmlEnd.ts')
  })
})

describe('planInit for a Vue app rendered in the browser', () => {
  const MAIN =
    "import { createApp } from 'vue'\nimport App from './App.vue'\ncreateApp(App).mount('#app')\n"
  const vueSpa = (overrides: Partial<InitFacts> = {}, files: Record<string, string> = {}) => {
    const all = {
      'src/main.ts': MAIN,
      'src/App.vue': '<template>\n  <p />\n</template>\n',
      ...files,
    }
    return createFacts(
      {
        root: undefined,
        rootCandidates: [],
        vueSpa: { packageJson: { dependencies: { vue: '^3.5.0' } }, files: Object.keys(all) },
        ...overrides,
      },
      all
    )
  }

  it('writes the Vue theme files in src/theme, edits the entry and the root component, and installs', () => {
    const plan = planInit(vueSpa())
    expect(plan.creates.map((file) => file.path)).toEqual([
      'src/theme/themes.ts',
      'src/theme/Providers.vue',
      'src/theme/setup.ts',
      'src/theme/plugins.ts',
    ])
    expect(plan.edits.map((edit) => edit.path)).toEqual(['src/main.ts', 'src/App.vue'])
    expect(plan.install?.args[1]).toBe('@gild-ui/vue@^0.1.0')
    // With no src, in theme/; with the Vue package, no install.
    const flat = planInit(vueSpa({ hasSrcFolder: false, hasDesignSystem: true }))
    expect(flat.creates[0].path).toBe('theme/themes.ts')
    expect(flat.install).toBeUndefined()
    // A setup module of the app's own is not imported.
    const own = planInit(vueSpa({}, { 'src/theme/setup.ts': 'export function setup() {}\n' }))
    expect(own.edits[0].after).not.toContain('theme/setup')
  })

  it("leaves the entry to the developer when the plugins module is not init's", () => {
    const plan = planInit(vueSpa({}, { 'src/theme/plugins.ts': 'export {}\n' }))
    expect(plan.edits).toEqual([])
    expect(plan.manual).toEqual(['Set up the theme by hand: https://gild-ui.soroush.design/vue/'])
  })
})

describe('planInit for an Astro app of Vue parts', () => {
  const CONFIG =
    "import vue from '@astrojs/vue'\nexport default defineConfig({\n  integrations: [vue()],\n})\n"
  const astroVue = (overrides: Partial<InitFacts> = {}, files: Record<string, string> = {}) => {
    const all = { 'astro.config.mjs': CONFIG, ...files }
    return createFacts(
      {
        root: undefined,
        rootCandidates: [],
        astroVue: {
          packageJson: {
            dependencies: { astro: '^7.0.0', '@astrojs/vue': '^7.0.0', vue: '^3.5.0' },
          },
          files: Object.keys(all),
        },
        ...overrides,
      },
      all
    )
  }

  it('writes the theme, the entry and the middleware, edits the config once for both changes, and says to wrap each part', () => {
    const plan = planInit(astroVue())
    expect(plan.creates.map((file) => file.path)).toEqual([
      'src/theme/themes.ts',
      'src/theme/Providers.vue',
      'src/theme/setup.ts',
      'src/theme/plugins.ts',
      'src/vueApp.ts',
      'src/middleware.ts',
    ])
    expect(plan.edits).toHaveLength(1)
    expect(plan.edits[0].after).toContain(
      "integrations: [setupEngine(), vue({ appEntrypoint: '/src/vueApp' })]"
    )
    expect(plan.manual).toEqual([
      expect.stringContaining('Each Vue part of a page is an app of its own'),
    ])
    expect(plan.install?.args[1]).toBe('@gild-ui/vue@^0.1.0')
  })

  it('names the entry in a config whose setup is wired, with no setup it did not write, and no config', () => {
    const wired = planInit(astroVue({}, { 'src/theme/setup.ts': 'export function setup() {}\n' }))
    expect(wired.edits[0].after).toContain("vue({ appEntrypoint: '/src/vueApp' })")
    expect(wired.edits[0].after).not.toContain('setupEngine')
    const facts = astroVue()
    const noConfig = planInit({ ...facts, astroVue: { ...facts.astroVue!, files: [] } })
    expect(noConfig.manual).toEqual(
      expect.arrayContaining([expect.stringContaining('init found no astro.config')])
    )
    const done = planInit(
      astroVue({ hasDesignSystem: true }, { 'src/theme/plugins.ts': 'export {}\n' })
    )
    expect(done.manual).toEqual(['Set up the theme by hand: https://gild-ui.soroush.design/vue/'])
    expect(done.install).toBeUndefined()
  })
})

describe('planInit for a Nuxt app', () => {
  const CONFIG = 'export default defineNuxtConfig({\n  devtools: { enabled: true },\n})\n'
  const APP = '<template>\n  <NuxtPage />\n</template>\n'
  const nuxt = (
    overrides: Partial<InitFacts> = {},
    files: Record<string, string> = {},
    hasModule = false
  ) => {
    const all = { 'nuxt.config.ts': CONFIG, 'app/app.vue': APP, ...files }
    return createFacts(
      {
        root: undefined,
        rootCandidates: [],
        nuxt: {
          packageJson: { dependencies: { nuxt: '^4.7.1', vue: '^3.5.0' } },
          files: Object.keys(all),
          hasModule,
        },
        ...overrides,
      },
      all
    )
  }

  it('writes the theme files and the Nuxt plugin in app/, edits the config and app.vue, and installs the module', () => {
    const plan = planInit(nuxt())
    expect(plan.creates.map((file) => file.path)).toEqual([
      'app/theme/themes.ts',
      'app/theme/Providers.vue',
      'app/theme/setup.ts',
      'app/theme/plugins.ts',
      'app/plugins/gild.ts',
    ])
    expect(plan.creates[2].content).toContain("import { themeCookie } from '@gild-ui/nuxt/cookie'")
    expect(plan.creates[4].content).toContain("import { installPlugins } from '../theme/plugins'")
    expect(plan.edits.map((edit) => edit.path)).toEqual(['nuxt.config.ts', 'app/app.vue'])
    expect(plan.edits[0].after).toContain("  modules: ['@gild-ui/nuxt'],\n  gild: {")
    expect(plan.manual).toEqual([])
    expect(plan.install?.args).toEqual([
      'add',
      '@gild-ui/vue@^0.1.0',
      '@gild-ui/core@^0.1.0',
      '@gild-ui/nuxt@^0.1.0',
      '--ignore-scripts',
    ])
  })

  it('writes in theme/ of an app with no app folder, in JavaScript, and installs only what it lacks', () => {
    const facts = nuxt({ isTypeScript: false, hasDesignSystem: true })
    const flat = planInit({
      ...facts,
      nuxt: { ...facts.nuxt!, files: ['nuxt.config.js', 'app.vue'] },
      readFile: (path) => ({ 'nuxt.config.js': CONFIG, 'app.vue': APP })[path],
    })
    expect(flat.creates.map((file) => file.path)).toEqual([
      'theme/themes.js',
      'theme/Providers.vue',
      'theme/setup.js',
      'theme/plugins.js',
      'plugins/gild.js',
    ])
    expect(flat.edits[0].after).toContain("setup: '~/theme/setup.js',")
    expect(flat.install?.args).toEqual(['add', '@gild-ui/nuxt@^0.1.0', '--ignore-scripts'])
    expect(planInit(nuxt({ hasDesignSystem: true }, {}, true)).install).toBeUndefined()
  })

  it("leaves the plugin of the app's own, and the config to the developer with a setup module of its own", () => {
    const plan = planInit(
      nuxt(
        {},
        {
          'app/plugins/gild.ts': 'export default {}\n',
          'app/theme/setup.ts': 'export function setup() {}\n',
        }
      )
    )
    expect(plan.skips.map((skip) => skip.path)).toEqual([
      'app/theme/setup.ts',
      'app/plugins/gild.ts',
    ])
    expect(plan.edits.map((edit) => edit.path)).toEqual(['app/app.vue'])
    expect(plan.manual).toEqual([
      expect.stringContaining('installPlugins(nuxtApp.vueApp)'),
      expect.stringContaining("Add Gild UI's module to the app's config"),
    ])
  })

  it("leaves the setup to the developer when the plugins module is not init's", () => {
    const plan = planInit(nuxt({}, { 'app/theme/plugins.ts': 'export {}\n' }))
    expect(plan.edits).toEqual([])
    expect(plan.manual).toEqual([
      'Set up the theme by hand: https://gild-ui.soroush.design/vue/nuxt/',
    ])
  })
})

describe('planInit for an app of React Router in framework mode', () => {
  const ROOT = `import { Outlet, Scripts } from 'react-router'

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  return <Outlet />
}
`
  const reactRouter = (
    overrides: Partial<InitFacts> = {},
    files: Record<string, string> = { 'app/root.tsx': ROOT }
  ) =>
    createFacts(
      {
        hasSrcFolder: false,
        root: undefined,
        rootCandidates: [],
        reactRouter: {
          packageJson: { devDependencies: { '@react-router/dev': '8.5.5' } },
          files: Object.keys(files),
        },
        ...overrides,
      },
      files
    )

  it('writes the theme in app/theme, and edits the root route with no registry', () => {
    const plan = planInit(reactRouter())
    expect(plan.creates.map((file) => file.path)).toEqual([
      'app/theme/themes.ts',
      'app/theme/Providers.ts',
      'app/theme/setup.ts',
    ])
    expect(plan.edits.map((edit) => edit.path)).toEqual(['app/root.tsx'])
    const after = plan.edits[0].after
    expect(after.startsWith("import './theme/setup'\nimport { Outlet")).toBe(true)
    expect(after).toContain("import { Providers } from './theme/Providers'")
    expect(after).toContain('<html lang="en" suppressHydrationWarning>')
    expect(after).toContain(
      '<Providers>\n          {children}\n          <Scripts />\n        </Providers>'
    )
    expect(after).not.toContain('StyleRegistry')
    expect(plan.manual).toEqual([])
    expect(plan.install?.args).toEqual([
      'add',
      '@gild-ui/react@^0.1.0',
      '@gild-ui/core@^0.1.0',
      '--ignore-scripts',
    ])
    // A second run has nothing to write.
    const files = Object.fromEntries([
      ['app/root.tsx', after],
      ...plan.creates.map((file) => [file.path, file.content]),
    ])
    expect(isPlanEmpty(planInit(reactRouter({ hasDesignSystem: true }, files)))).toBe(true)
  })

  it('leaves a root route an earlier init wired below its imports as it is, with a note', () => {
    const root = ROOT.replace(
      "from 'react-router'\n",
      "from 'react-router'\nimport { Providers } from './theme/Providers'\nimport { setup } from './theme/setup'\n\nsetup()\n"
    )
    const plan = planInit(reactRouter({ hasDesignSystem: true }, { 'app/root.tsx': root }))
    expect(plan.edits[0].after.startsWith('import { Outlet')).toBe(true)
    expect(plan.edits[0].after).not.toContain("import './theme/setup'")
    expect(plan.manual).toEqual([
      expect.stringMatching(/^app\/root\.tsx imports \.\/theme\/setup below other imports/),
    ])
  })

  it('prints the lines of a root route that is not the standard shape, and of one it cannot find', () => {
    const odd = planInit(reactRouter({}, { 'app/root.tsx': 'export { Layout } from "./Layout"\n' }))
    expect(odd.edits).toEqual([])
    expect(odd.manual).toEqual([expect.stringMatching(/^app\/root\.tsx is not the standard shape/)])
    expect(odd.manual[0]).toContain(
      "the import of the setup module first:\n\nimport './theme/setup'\nimport { ThemeScript }"
    )
    expect(odd.manual[0]).toContain('<Providers>{children}</Providers>')

    const missing = planInit(reactRouter({ isTypeScript: false }, {}))
    expect(missing.manual).toEqual([
      expect.stringMatching(/^init found no root route \(app\/root\.jsx\)\./),
    ])
    expect(planInit(reactRouter({}, {})).manual[0]).toMatch(
      /^init found no root route \(app\/root\.tsx\)\./
    )
  })

  it("wires no setup it did not write, and leaves the root to the developer when the theme is not init's", () => {
    const noSetup = planInit(
      reactRouter(
        {},
        { 'app/root.tsx': ROOT, 'app/theme/setup.ts': 'export function setup() {}\n' }
      )
    )
    expect(noSetup.edits[0].after).not.toContain('setup')
    const odd = planInit(
      reactRouter(
        {},
        { 'app/root.tsx': 'export {}\n', 'app/theme/setup.ts': 'export function setup() {}\n' }
      )
    )
    expect(odd.manual[0]).not.toContain('setup()')

    const theirs = planInit(
      reactRouter({}, { 'app/root.tsx': ROOT, 'app/theme/themes.ts': 'export default {}\n' })
    )
    expect(theirs.edits).toEqual([])
    expect(theirs.manual).toEqual([
      'Set up the theme by hand: https://gild-ui.soroush.design/react/installation/',
    ])
  })
})
