// @vitest-environment node
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { nodeFileSystem } from './apply/fileSystem'
import { runInit, type InitOptions } from './init'
import { MARKER } from './templates/templates'
import { createTestApp, createTestIo, APP_VERSION, NEXT_LAYOUT, VITE_ROOT } from './testApp'

const DESIGN_SYSTEM = {
  name: '@gild-ui/react',
  peerDependencies: { react: '^18.0.0 || ^19.0.0' },
}

const YES: InitOptions = { isConfirmed: true, isDryRun: false, scheme: undefined }
const ASK: InitOptions = { ...YES, isConfirmed: false }

const createViteApp = (files: Record<string, string> = {}) =>
  createTestApp({ 'src/main.tsx': VITE_ROOT, 'pnpm-lock.yaml': '', ...files })

const read = (root: string, path: string) => readFileSync(join(root, path), 'utf8')

/** Every file and folder in the app, but its .git folder. */
const listApp = (root: string) =>
  readdirSync(root, { recursive: true })
    .map((path) => String(path).replaceAll('\\', '/'))
    .filter((path) => !path.startsWith('.git'))
    .sort()

describe('runInit', () => {
  it('sets up the app with --yes: the files, the root, the install, then the closing message', async () => {
    const root = createViteApp()
    const { io, commands, getOutput } = createTestIo(root)
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)

    expect(read(root, 'src/theme/themes.ts').startsWith(MARKER)).toBe(true)
    expect(read(root, 'src/theme/Providers.ts')).toContain("defaultTheme = 'light',")
    expect(read(root, 'src/main.tsx')).toContain("import { Providers } from './theme/Providers.ts'")
    expect(commands.map(({ command, args, options }) => [command, args, options])).toEqual([
      [
        'pnpm',
        [
          'add',
          `@gild-ui/react@^${APP_VERSION}`,
          `@gild-ui/core@^${APP_VERSION}`,
          '--ignore-scripts',
        ],
        { cwd: root, env: {}, showOutput: true },
      ],
    ])
    const output = getOutput()
    expect(output).toContain('init will set up @gild-ui/react in test-app:')
    expect(output).toContain('npx skills add soroush-tech/gild-ui')
    expect(output).toContain('for any MCP client: https://mcp.gild-ui.soroush.design\n')
    expect(output).toContain('https://gild-ui.soroush.design/react/installation/#fonts')
    expect(output).toContain('Make the themes your own in src/theme/themes.ts.')
    expect(output).not.toContain('Still left to you')
  })

  it('writes no agent folder: only the theme, the providers and the root change', async () => {
    const root = createViteApp()
    const before = listApp(root)
    await runInit(YES, createTestIo(root).io, DESIGN_SYSTEM)
    expect(listApp(root).filter((path) => !before.includes(path))).toEqual([
      'src/theme',
      'src/theme/Providers.ts',
      'src/theme/setup.ts',
      'src/theme/themes.ts',
    ])
  })

  it('changes nothing on a second run', async () => {
    const root = createViteApp()
    await runInit(YES, createTestIo(root).io, DESIGN_SYSTEM)
    // A real install lists the package in package.json; the test's install ran nothing.
    const dependencies = { react: '19.0.0', '@gild-ui/react': '^0.1.0' }
    writeFileSync(join(root, 'package.json'), JSON.stringify({ dependencies }))
    const { io, commands, getOutput } = createTestIo(root)
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)
    expect(getOutput()).toBe('Gild UI is already set up here: init has nothing to change.\n')
    expect(commands.map(({ command }) => command)).toEqual([])
  })

  it('counts an app that has the component library alone as set up, and installs nothing', async () => {
    const root = createViteApp()
    await runInit(YES, createTestIo(root).io, DESIGN_SYSTEM)
    const dependencies = { react: '19.0.0', '@gild-ui/react': '^0.1.0' }
    writeFileSync(join(root, 'package.json'), JSON.stringify({ dependencies }))
    const { io, commands, getOutput } = createTestIo(root)
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)
    expect(getOutput()).toBe('Gild UI is already set up here: init has nothing to change.\n')
    expect(commands.map(({ command }) => command)).toEqual([])
  })

  it('reports what it skipped even when there is nothing left to change', async () => {
    const root = createViteApp({
      'package.json': JSON.stringify({
        dependencies: { react: '19.0.0', '@gild-ui/react': '0.1.0' },
      }),
      'src/theme/themes.ts': 'export default {}',
    })
    const { io, getOutput } = createTestIo(root)
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)
    expect(getOutput()).toContain('Skip:\n  src/theme/themes.ts: exists, and init did not write it')
    expect(read(root, 'src/theme/themes.ts')).toBe('export default {}')
  })

  it('previews only, with no terminal and no --yes,', async () => {
    const root = createViteApp()
    const { io, commands, getOutput } = createTestIo(root)
    expect(await runInit(ASK, io, DESIGN_SYSTEM)).toBe(0)
    expect(getOutput()).toContain(
      'Preview only: there is no terminal to answer in. Run again with --yes to apply.'
    )
    expect(getOutput()).toContain('Edit src/main.tsx:')
    expect(commands).toEqual([])
    expect(existsSync(join(root, 'src/theme'))).toBe(false)
  })

  it('prints the plan and exits on --dry-run', async () => {
    const root = createViteApp()
    const { io, commands, getOutput } = createTestIo(root, { isInteractive: true })
    expect(await runInit({ ...YES, isDryRun: true }, io, DESIGN_SYSTEM)).toBe(0)
    expect(getOutput()).toContain('Create:\n  src/theme/themes.ts\n  src/theme/Providers.ts')
    expect(getOutput()).toContain('Dry run: nothing was changed.')
    expect(commands).toEqual([])
    expect(existsSync(join(root, 'src/theme'))).toBe(false)
  })

  it('installs the version of --tag on npm exactly, and a stable one with a caret', async () => {
    const readVersions = async () => ({
      distTags: { alpha: '0.1.0-alpha.4' },
      versions: ['0.1.0-alpha.4', '0.1.0'],
    })
    const cases = [
      ['alpha', '0.1.0-alpha.4'],
      ['0.1.0', '^0.1.0'],
    ]
    for (const [tag, range] of cases) {
      const root = createViteApp()
      const { io, commands, getOutput } = createTestIo(root)
      const options = { ...YES, isDryRun: true, tag }
      expect(await runInit(options, io, DESIGN_SYSTEM, nodeFileSystem, readVersions)).toBe(0)
      const install = `pnpm add @gild-ui/react@${range} @gild-ui/core@${range} --ignore-scripts`
      expect(getOutput()).toContain(`Install:\n  ${install}\n`)
      expect(commands).toEqual([])
    }
  })

  it('changes nothing when --tag names what npm does not have, or npm cannot be read', async () => {
    const root = createViteApp()
    const before = listApp(root)
    const offline = async () => {
      throw new Error('The operation was aborted due to timeout')
    }
    const { io, commands, getOutput } = createTestIo(root)
    expect(await runInit({ ...YES, tag: 'rc' }, io, DESIGN_SYSTEM, nodeFileSystem, offline)).toBe(1)
    expect(getOutput()).toBe(
      'init could not read the versions of @gild-ui/react from the npm registry: The operation was aborted due to timeout. Nothing was written: check the connection, or run it without --tag.\n'
    )
    expect(commands).toEqual([])
    expect(listApp(root)).toEqual(before)
  })

  it('asks for the scheme and a yes in a terminal', async () => {
    const root = createViteApp()
    const { io, getOutput } = createTestIo(root, { isInteractive: true, answers: ['dark', 'y'] })
    expect(await runInit(ASK, io, DESIGN_SYSTEM)).toBe(0)
    expect(getOutput()).toContain('? Default color scheme\n')
    expect(getOutput()).toContain('Apply these changes? (y/N) ')
    expect(read(root, 'src/theme/Providers.ts')).toContain("defaultTheme = 'dark',")
  })

  it('writes nothing without a yes', async () => {
    const root = createViteApp()
    const { io, commands, getOutput } = createTestIo(root, { isInteractive: true })
    expect(await runInit(ASK, io, DESIGN_SYSTEM)).toBe(0)
    expect(getOutput()).toContain('Nothing was changed.')
    expect(commands.map(({ command }) => command)).toEqual([])
    expect(read(root, 'src/main.tsx')).toBe(VITE_ROOT)
    expect(existsSync(join(root, 'src/theme'))).toBe(false)
  })

  it('does not ask for a scheme it was given', async () => {
    const root = createViteApp()
    const { io, getOutput } = createTestIo(root, { isInteractive: true, answers: ['yes'] })
    expect(await runInit({ ...ASK, scheme: 'dark' }, io, DESIGN_SYSTEM)).toBe(0)
    expect(getOutput()).not.toContain('Default color scheme')
    expect(read(root, 'src/theme/Providers.ts')).toContain("defaultTheme = 'dark',")
  })

  it('runs no git, whatever state the folder is in', async () => {
    const { io, commands } = createTestIo(createViteApp(), {
      run: (command) => ({ status: command === 'git' ? 128 : 0, stdout: '' }),
    })
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)
    expect(existsSync(join(io.cwd, 'src/theme/themes.ts'))).toBe(true)
    expect(commands.map(({ command }) => command)).not.toContain('git')
  })

  it('refuses a folder with no package.json, an app with no React, and a framework it does not set up yet', async () => {
    const cases: [Record<string, string>, RegExp][] = [
      [{ 'package.json': '' }, /^There is no package.json in this folder/],
      [
        { 'package.json': JSON.stringify({ dependencies: {} }) },
        /^init found no React in this app/,
      ],
      [
        { 'package.json': JSON.stringify({ dependencies: { react: '19.0.0', gatsby: '5.14.0' } }) },
        /^This looks like a Gatsby app\. init sets up client-rendered React apps, and apps of Next\.js, Vike and React Router/,
      ],
    ]
    for (const [files, message] of cases) {
      const root = createTestApp(files)
      if (files['package.json'] === '') rmSync(join(root, 'package.json'))
      const { io, getOutput } = createTestIo(root)
      expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(1)
      expect(getOutput()).toMatch(message)
    }
  })

  it('accepts React on the floor, and refuses React below it without changing anything', async () => {
    const app = (react: string) =>
      createViteApp({
        'package.json': JSON.stringify({ dependencies: { react, 'react-dom': react } }),
      })
    const accepted = createTestIo(app('18.0.0'))
    expect(await runInit({ ...YES, isDryRun: true }, accepted.io, DESIGN_SYSTEM)).toBe(0)

    const refused = createTestIo(app('17.0.2'))
    expect(await runInit(YES, refused.io, DESIGN_SYSTEM)).toBe(1)
    expect(refused.getOutput()).toBe(
      'This app has React 17.0.2, and Gild UI needs React ^18.0.0 || ^19.0.0. init changes nothing, and never upgrades React.\n'
    )
    expect(existsSync(join(refused.io.cwd, 'src/theme'))).toBe(false)
  })

  it('leaves the app unchanged when a write fails', async () => {
    const root = createViteApp()
    const { io, commands, getOutput } = createTestIo(root)
    let writes = 0
    const fileSystem = {
      ...nodeFileSystem,
      // The edit's write fails; the write that restores the original then succeeds.
      writeFile: (path: string, content: string) => {
        writes += 1
        if (writes === 1) throw new Error('disk full')
        nodeFileSystem.writeFile(path, content)
      },
    }
    expect(await runInit(YES, io, DESIGN_SYSTEM, fileSystem)).toBe(1)
    expect(getOutput()).toContain('init stopped: disk full. Every change it made was taken back.')
    expect(read(root, 'src/main.tsx')).toBe(VITE_ROOT)
    expect(existsSync(join(root, 'src/theme'))).toBe(false)
    // The install runs last, so it never ran.
    expect(commands.map(({ command }) => command)).toEqual([])
  })

  it('says so when it could not take a change back', async () => {
    const root = createViteApp()
    const fileSystem = {
      ...nodeFileSystem,
      writeFile: () => {
        throw new Error('disk full')
      },
      removeFile: () => {
        throw new Error('locked')
      },
    }
    const { io, getOutput } = createTestIo(root)
    expect(await runInit(YES, io, DESIGN_SYSTEM, fileSystem)).toBe(1)
    expect(getOutput()).toContain('It could not take back every change: check the files.')
  })

  it('keeps the files and prints the command when the install fails', async () => {
    const root = createViteApp()
    const { io, getOutput } = createTestIo(root, {
      run: () => ({ status: 1, stdout: '' }),
    })
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(1)
    expect(getOutput()).toContain(
      `The install failed. The files are written; install the package yourself:\n  pnpm add @gild-ui/react@^${APP_VERSION} @gild-ui/core@^${APP_VERSION} --ignore-scripts`
    )
    expect(existsSync(join(root, 'src/theme/themes.ts'))).toBe(true)
  })

  it('names what is left to do in the closing message, for an app with no root it can edit', async () => {
    const root = createTestApp({
      'package.json': JSON.stringify({
        dependencies: { react: '19.0.0', '@gild-ui/react': '0.1.0' },
      }),
      'tsconfig.json': '{}',
    })
    const { io, commands, getOutput } = createTestIo(root)
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)
    expect(existsSync(join(root, 'src/theme/themes.ts'))).toBe(true)
    expect(getOutput()).toContain(
      'Still left to you:\n  - init found no file that calls createRoot'
    )
    expect(getOutput()).toContain('init will set up @gild-ui/react in this app:')
    // Already a dependency: no install.
    expect(commands.map(({ command }) => command)).toEqual([])
  })

  it('writes JavaScript in an app with no root and no tsconfig.json', async () => {
    const root = createTestApp({
      'package.json': JSON.stringify({ dependencies: { react: '19.0.0' } }),
    })
    expect(await runInit(YES, createTestIo(root).io, DESIGN_SYSTEM)).toBe(0)
    expect(existsSync(join(root, 'src/theme/themes.js'))).toBe(true)
  })

  it('keeps a theme it wrote before, and adds what is missing', async () => {
    const root = createViteApp({ 'src/theme/themes.ts': `${MARKER} edited` })
    const { io, getOutput } = createTestIo(root)
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)
    expect(read(root, 'src/theme/themes.ts')).toBe(`${MARKER} edited`)
    expect(existsSync(join(root, 'src/theme/Providers.ts'))).toBe(true)
    expect(getOutput()).not.toContain('Make the themes your own')
  })

  it('skips the scheme question when it creates no providers', async () => {
    const root = createViteApp({ 'src/theme/Providers.ts': `${MARKER}` })
    const { io, getOutput } = createTestIo(root, { isInteractive: true, answers: ['y'] })
    expect(await runInit(ASK, io, DESIGN_SYSTEM)).toBe(0)
    expect(getOutput()).not.toContain('Default color scheme')
  })
})

describe('runInit in a workspace', () => {
  const REACT_APP = JSON.stringify({
    name: '@acme/web',
    dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' },
  })
  // A workspace's root, as pnpm keeps it: no React of its own, and its apps under apps/.
  const createWorkspace = (files: Record<string, string> = {}) =>
    createTestApp({
      'package.json': JSON.stringify({ name: 'acme', private: true }),
      'pnpm-workspace.yaml': "packages:\n  - 'apps/*'\n",
      'pnpm-lock.yaml': '',
      ...files,
    })

  it('sets up the one app in it, from its root, and installs in that app', async () => {
    const root = createWorkspace({
      'apps/web/package.json': REACT_APP,
      'apps/web/src/main.tsx': VITE_ROOT,
      'packages/utils/package.json': JSON.stringify({ name: '@acme/utils' }),
    })
    const app = join(root, 'apps/web')
    const { io, commands, getOutput } = createTestIo(root)
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)

    expect(getOutput()).toMatch(
      /^This is a workspace's root: init sets up the app in apps\/web\.\n\ninit will set up @gild-ui\/react in @acme\/web:/
    )
    expect(read(app, 'src/theme/themes.ts').startsWith(MARKER)).toBe(true)
    expect(read(app, 'src/main.tsx')).toContain("import { Providers } from './theme/Providers.ts'")
    expect(existsSync(join(root, 'src'))).toBe(false)
    // pnpm adds the package to the app it runs in, not to the workspace's root.
    expect(commands.at(-1)).toEqual({
      command: 'pnpm',
      args: [
        'add',
        `@gild-ui/react@^${APP_VERSION}`,
        `@gild-ui/core@^${APP_VERSION}`,
        '--ignore-scripts',
      ],
      options: { cwd: app, env: {}, showOutput: true },
    })
  })

  it('refuses a root with more than one app, or none, and names where to run it', async () => {
    const several = createWorkspace({
      'apps/web/package.json': REACT_APP,
      'apps/web/src/main.tsx': VITE_ROOT,
      'src/main.tsx': VITE_ROOT,
    })
    const { io, getOutput } = createTestIo(several)
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(1)
    expect(getOutput()).toBe(
      "This is a workspace's root with more than one app (apps/web, .). Run init in the one to set up, for example: cd apps/web\n"
    )
    expect(listApp(several)).not.toContain('apps/web/src/theme')

    const none = createTestIo(createWorkspace({ 'apps/web/package.json': REACT_APP }))
    expect(await runInit(YES, none.io, DESIGN_SYSTEM)).toBe(1)
    expect(none.getOutput()).toMatch(/^This is a workspace's root, and init found no app in it/)
  })

  it("sets up a workspace's root that is the app itself", async () => {
    const root = createViteApp({
      'package.json': JSON.stringify({
        name: 'acme',
        workspaces: ['packages/*'],
        dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' },
      }),
    })
    const { io, getOutput } = createTestIo(root)
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)
    expect(getOutput()).toMatch(/^init will set up @gild-ui\/react in acme:/)
    expect(existsSync(join(root, 'src/theme/themes.ts'))).toBe(true)
  })

  it("never takes a nested package's root for the app's own", async () => {
    const root = createViteApp({
      'examples/demo/package.json': REACT_APP,
      'examples/demo/src/main.tsx': VITE_ROOT,
    })
    expect(await runInit(YES, createTestIo(root).io, DESIGN_SYSTEM)).toBe(0)
    expect(read(root, 'src/main.tsx')).toContain('<Providers>')
    expect(read(root, 'examples/demo/src/main.tsx')).toBe(VITE_ROOT)
  })
})

describe('runInit in an app of the web and React Native', () => {
  // An Expo app with a web build, as its template writes it: React Native, react-dom, no src.
  const EXPO_APP = {
    name: 'phone-and-web',
    dependencies: {
      expo: '~55.0.0',
      react: '19.2.8',
      'react-dom': '19.2.8',
      'react-native': '0.83.0',
      'react-native-web': '^0.21.0',
    },
  }
  const createExpoApp = (packageJson: object = EXPO_APP, files: Record<string, string> = {}) =>
    createTestApp({
      'package.json': JSON.stringify(packageJson),
      'tsconfig.json': '{}',
      'app/_layout.tsx': 'export default function RootLayout() { return null }\n',
      'package-lock.json': '',
      ...files,
    })

  it('sets up @gild-ui/react-hybrid: the files, the install, and the lines of the entry left to you', async () => {
    const root = createExpoApp()
    const { io, commands, getOutput } = createTestIo(root)
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)

    expect(read(root, 'theme/themes.ts').startsWith(MARKER)).toBe(true)
    expect(read(root, 'theme/Providers.ts')).toContain('createElement(PortalHost, null, children)')
    expect(read(root, 'theme/setup.ts')).toContain('@gild-ui/react-hybrid/engine')
    // The entry is not one standard shape: init edits none.
    expect(read(root, 'app/_layout.tsx')).toBe(
      'export default function RootLayout() { return null }\n'
    )
    expect(commands.map(({ command, args }) => [command, args])).toEqual([
      [
        'npm',
        [
          'install',
          `@gild-ui/react-hybrid@^${APP_VERSION}`,
          `@gild-ui/core@^${APP_VERSION}`,
          '--ignore-scripts',
        ],
      ],
    ])
    const output = getOutput()
    expect(output).toContain('init will set up @gild-ui/react-hybrid in phone-and-web:')
    expect(output).toContain('Still left to you:')
    expect(output).toContain('Import theme/setup.ts first in the entry of the app')
    expect(output).toContain('npx expo install react-native-svg')
    expect(output).toContain("import { Button } from '@gild-ui/react-hybrid/Button'")
    expect(output).toContain('Make the themes your own in theme/themes.ts.')
  })

  it('writes JavaScript in src/theme of an app with src and no tsconfig.json, and installs nothing it has', async () => {
    const root = createExpoApp(
      {
        ...EXPO_APP,
        dependencies: {
          ...EXPO_APP.dependencies,
          '@gild-ui/react-hybrid': '^0.2.0',
          'react-native-svg': '15.12.0',
        },
      },
      { 'src/App.js': 'export default function App() { return null }\n' }
    )
    rmSync(join(root, 'tsconfig.json'))
    const { io, commands, getOutput } = createTestIo(root)
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)
    expect(read(root, 'src/theme/Providers.js')).not.toContain('ReactNode')
    expect(commands).toEqual([])
    expect(getOutput()).not.toContain('react-native-svg')

    // A second run has nothing to change, and nothing left to say.
    const again = createTestIo(root)
    expect(await runInit(YES, again.io, DESIGN_SYSTEM)).toBe(0)
    expect(again.getOutput()).toBe('Gild UI is already set up here: init has nothing to change.\n')
  })

  it('refuses an app of React Native with no web build, and React below the range of the hybrid package', async () => {
    const phoneOnly = createTestIo(
      createExpoApp({ dependencies: { react: '19.2.8', 'react-native': '0.83.0' } })
    )
    expect(await runInit(YES, phoneOnly.io, DESIGN_SYSTEM)).toBe(1)
    expect(phoneOnly.getOutput()).toMatch(
      /^This looks like a React Native app with no web build\. init sets up an app of React Native that runs on the web too \(react-dom in its dependencies\) with @gild-ui\/react-hybrid/
    )

    const old = createTestIo(
      createExpoApp({
        dependencies: { ...EXPO_APP.dependencies, react: '19.1.0', 'react-dom': '19.1.0' },
      })
    )
    expect(await runInit(YES, old.io, DESIGN_SYSTEM)).toBe(1)
    expect(old.getOutput()).toMatch(/^This app has React 19\.1\.0, and Gild UI needs React \^19\./)
    expect(existsSync(join(old.io.cwd, 'theme'))).toBe(false)
  })
})

describe('runInit in an app of Next.js', () => {
  // An app create-next-app writes: the App Router in app/, TypeScript, npm.
  const NEXT_APP = {
    name: 'next-app',
    dependencies: { next: '16.5.3', react: '19.3.1', 'react-dom': '19.3.1' },
  }
  const createNextApp = (packageJson: object = NEXT_APP, files: Record<string, string> = {}) =>
    createTestApp({
      'package.json': JSON.stringify(packageJson),
      'tsconfig.json': '{}',
      'next.config.ts': 'export default {}\n',
      'app/layout.tsx': NEXT_LAYOUT,
      'app/page.tsx': 'export default function Home() {\n  return <main />\n}\n',
      'package-lock.json': '',
      ...files,
    })

  it('sets up the App Router: the theme, the instrumentation, the root layout and the registry', async () => {
    const root = createNextApp()
    const { io, commands, getOutput } = createTestIo(root)
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)

    expect(read(root, 'theme/themes.ts').startsWith(MARKER)).toBe(true)
    expect(read(root, 'theme/Providers.ts')).toContain("'use client'")
    expect(read(root, 'instrumentation.ts')).toContain("import { setup } from './theme/setup'")
    expect(read(root, 'instrumentation-client.ts')).toContain("\nimport './theme/setup'\n")
    const layout = read(root, 'app/layout.tsx')
    expect(layout.startsWith('import "../theme/setup";\n')).toBe(true)
    expect(layout).toContain('import { StyleRegistry } from "@gild-ui/next";')
    expect(layout).toContain('import { Providers } from "../theme/Providers";')
    expect(layout).toContain('<Providers>{children}</Providers>')
    expect(layout).toContain('<html lang="en"')
    expect(layout).toContain('suppressHydrationWarning>')
    expect(read(root, 'next.config.ts')).toBe('export default {}\n')
    expect(commands.map(({ command, args }) => [command, args])).toEqual([
      [
        'npm',
        [
          'install',
          `@gild-ui/react@^${APP_VERSION}`,
          `@gild-ui/core@^${APP_VERSION}`,
          `@gild-ui/next@^${APP_VERSION}`,
          '--ignore-scripts',
        ],
      ],
    ])
    expect(getOutput()).toContain('init will set up @gild-ui/react in next-app:')
    expect(getOutput()).not.toContain('Still left to you')

    // A second run, once the packages are in package.json, has nothing to change.
    const installed = {
      ...NEXT_APP,
      dependencies: {
        ...NEXT_APP.dependencies,
        '@gild-ui/react': `^${APP_VERSION}`,
        '@gild-ui/next': `^${APP_VERSION}`,
      },
    }
    writeFileSync(join(root, 'package.json'), JSON.stringify(installed))
    const again = createTestIo(root)
    expect(await runInit(YES, again.io, DESIGN_SYSTEM)).toBe(0)
    expect(again.getOutput()).toBe('Gild UI is already set up here: init has nothing to change.\n')
  })

  it("sets up an app whose routes are in src/app, from a workspace's root it is", async () => {
    const root = createTestApp({
      'package.json': JSON.stringify({ ...NEXT_APP, workspaces: ['packages/*'] }),
      'tsconfig.json': '{}',
      'src/app/layout.tsx': NEXT_LAYOUT,
      'pnpm-lock.yaml': '',
    })
    const { io } = createTestIo(root)
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)
    expect(read(root, 'src/theme/setup.ts')).toContain('configure({ serverTheme: themes.light })')
    expect(read(root, 'src/instrumentation.ts')).toContain("from './theme/setup'")
    expect(read(root, 'src/app/layout.tsx').startsWith('import "../theme/setup";\n')).toBe(true)
  })

  it('refuses the Pages Router alone, and a Next.js below the range of the registry', async () => {
    const pages = createTestIo(
      createTestApp({
        'package.json': JSON.stringify(NEXT_APP),
        'pages/index.tsx': 'export default function Home() {\n  return null\n}\n',
      })
    )
    expect(await runInit(YES, pages.io, DESIGN_SYSTEM)).toBe(1)
    expect(pages.getOutput()).toMatch(
      /^This looks like a Next\.js app with the Pages Router only\. init sets up the App Router/
    )

    const old = createTestIo(
      createNextApp({ dependencies: { ...NEXT_APP.dependencies, next: '15.5.0' } })
    )
    expect(await runInit(YES, old.io, DESIGN_SYSTEM)).toBe(1)
    expect(old.getOutput()).toMatch(
      /^This app has Next\.js 15\.5\.0, and @gild-ui\/next needs Next\.js \^16\./
    )
    expect(existsSync(join(old.io.cwd, 'theme'))).toBe(false)

    // A version it cannot read, such as a tag, is taken for a recent one.
    const tagged = createTestIo(
      createNextApp({ dependencies: { ...NEXT_APP.dependencies, next: 'canary' } })
    )
    expect(await runInit({ ...YES, isDryRun: true }, tagged.io, DESIGN_SYSTEM)).toBe(0)
  })
})

describe('runInit in an app of Vike or React Router', () => {
  const app = (dependencies: Record<string, string>, files: Record<string, string> = {}) =>
    createTestApp({
      'package.json': JSON.stringify({
        name: 'framework-app',
        dependencies: { react: '19.3.1', 'react-dom': '19.3.1', ...dependencies },
      }),
      'tsconfig.json': '{}',
      ...files,
    })

  it('refuses a Vike, a vike-react or a React Router older than it sets up, changing nothing', async () => {
    const cases: [Record<string, string>, string][] = [
      [
        { vike: '0.4.228' },
        'This app has Vike 0.4.228, and init sets up Vike 0.4.229 or later. init changes nothing, and never upgrades Vike.\n',
      ],
      [
        { vike: '^0.4.240', 'vike-react': '0.6.10' },
        'This app has vike-react 0.6.10, and init sets up vike-react 0.6.11 or later. init changes nothing, and never upgrades vike-react.\n',
      ],
      [
        { '@react-router/dev': '6.28.0' },
        'This app has React Router 6.28.0, and init sets up React Router 7.0.0 or later. init changes nothing, and never upgrades React Router.\n',
      ],
    ]
    for (const [dependencies, message] of cases) {
      const { io, getOutput } = createTestIo(app(dependencies))
      expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(1)
      expect(getOutput()).toBe(message)
      expect(existsSync(join(io.cwd, 'theme'))).toBe(false)
    }
  })

  it("sets up an app whose versions it cannot read, such as React Router's *, from a workspace's root it is", async () => {
    const root = createTestApp({
      'package.json': JSON.stringify({
        dependencies: { react: '19.3.1', 'react-dom': '19.3.1', 'react-router': '*' },
        devDependencies: { '@react-router/dev': '*' },
        workspaces: ['packages/*'],
      }),
      'app/root.tsx': '',
    })
    const { io, getOutput } = createTestIo(root)
    expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)
    expect(getOutput()).toContain('init will set up @gild-ui/react in this app:')
    expect(read(root, 'app/theme/themes.js').startsWith(MARKER)).toBe(true)
  })

  it('writes the theme of a Vike app with src in src/theme', async () => {
    const root = app(
      { vike: '0.5.1', 'vike-react': '0.6.35' },
      {
        'src/pages/+config.ts':
          "import vikeReact from 'vike-react/config'\n\nexport default { extends: [vikeReact] }\n",
      }
    )
    expect(await runInit(YES, createTestIo(root).io, DESIGN_SYSTEM)).toBe(0)
    expect(read(root, 'src/pages/+Wrapper.tsx')).toContain("from '../theme/Providers'")
    expect(read(root, 'src/pages/+onCreateGlobalContext.ts')).toContain("from '../theme/setup'")
  })

  describe('in a Vue app', () => {
    const vueApp = (dependencies: Record<string, string>, files: Record<string, string> = {}) =>
      createTestApp({
        'package.json': JSON.stringify({ name: 'vue-app', dependencies }),
        'tsconfig.json': '{}',
        ...files,
      })

    it('refuses one it does not set up yet, a Vue below the range, and a vike-vue below the floor', async () => {
      const cases: [Record<string, string>, string][] = [
        [
          { vue: '^3.5.0', vike: '0.5.1' },
          'This looks like a Vue app of Vike. init sets up Vue apps rendered in the browser, Vue apps of Vike that render with vike-vue, Astro apps with @astrojs/vue and Nuxt apps, so it changes nothing here. To set it up by hand, see https://gild-ui.soroush.design/vue/\n',
        ],
        [
          { vue: '^3.5.0', nuxt: '3.17.0' },
          'This app has Nuxt 3.17.0, and @gild-ui/nuxt needs Nuxt ^4.7.1. init changes nothing, and never upgrades Nuxt.\n',
        ],
        [
          { vue: '3.4.0', vike: '0.5.1', 'vike-vue': '0.9.18' },
          'This app has Vue 3.4.0, and @gild-ui/vue needs Vue ^3.5.0. init changes nothing, and never upgrades Vue.\n',
        ],
        [
          { vue: '3.5.48', vike: '0.5.1', 'vike-vue': '0.9.4' },
          'This app has vike-vue 0.9.4, and init sets up vike-vue 0.9.5 or later. init changes nothing, and never upgrades vike-vue.\n',
        ],
      ]
      for (const [dependencies, message] of cases) {
        const { io, getOutput } = createTestIo(vueApp(dependencies))
        expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(1)
        expect(getOutput()).toBe(message)
        expect(existsSync(join(io.cwd, 'theme'))).toBe(false)
      }
    })

    it('sets up a Vue app rendered in the browser, in its entry and its root component', async () => {
      const root = vueApp(
        { vue: '^3.5.0', vite: '^8.0.0' },
        {
          'src/main.ts':
            "import { createApp } from 'vue'\nimport App from './App.vue'\n\ncreateApp(App).mount('#app')\n",
          'src/App.vue': '<template>\n  <h1>Hi</h1>\n</template>\n',
        }
      )
      const { io, commands } = createTestIo(root)
      expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)
      expect(read(root, 'src/main.ts')).toContain("installPlugins(createApp(App)).mount('#app')")
      expect(read(root, 'src/App.vue')).toContain('<Providers>')
      expect(commands.at(-1)!.args[1]).toMatch(/^@gild-ui\/vue@/)
    })

    it("sets up a Nuxt app with @gild-ui/vue and Gild UI's module, in its config and app.vue", async () => {
      const root = vueApp(
        { vue: '^3.5.0', nuxt: '^4.7.1' },
        {
          'nuxt.config.ts': 'export default defineNuxtConfig({\n})\n',
          'app/app.vue': '<template>\n  <NuxtPage />\n</template>\n',
        }
      )
      const { io, commands } = createTestIo(root)
      expect(await runInit(YES, io, DESIGN_SYSTEM)).toBe(0)
      expect(read(root, 'nuxt.config.ts')).toContain("modules: ['@gild-ui/nuxt'],")
      expect(read(root, 'app/app.vue')).toContain('<Providers>')
      expect(read(root, 'app/plugins/gild.ts').startsWith(MARKER)).toBe(true)
      expect(commands.at(-1)!.args.slice(1, 4)).toEqual([
        expect.stringMatching(/^@gild-ui\/vue@/),
        expect.stringMatching(/^@gild-ui\/core@/),
        expect.stringMatching(/^@gild-ui\/nuxt@/),
      ])
    })

    it('sets up an app of vike-vue with @gild-ui/vue, asking for the scheme of the providers', async () => {
      const root = vueApp(
        { vue: 'latest', vike: '0.5.1', 'vike-vue': '0.9.18' },
        {
          'pages/+config.ts':
            "import vikeVue from 'vike-vue/config'\nexport default { extends: [vikeVue] }\n",
        }
      )
      const { io, getOutput } = createTestIo(root, { isInteractive: true, answers: ['dark', 'y'] })
      expect(await runInit(ASK, io, DESIGN_SYSTEM)).toBe(0)
      expect(getOutput()).toContain('init will set up @gild-ui/vue in vue-app:')
      expect(getOutput()).toContain("import { Button } from '@gild-ui/vue/Button'")
      expect(read(root, 'theme/Providers.vue')).toContain('default-theme="dark"')
    })
  })
})
