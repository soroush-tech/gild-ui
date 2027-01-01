// @vitest-environment node
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { nodeFileSystem, type FileSystem } from '../apply/fileSystem'
import { APP_PACKAGE_VERSION } from '../designSystemPackage'
import type { RunOptions, RunResult } from '../io'
import type { PackageVersions } from '../registry'
import { createTestIo } from '../testApp'
import { runCreate, toPackageName, type CreateDependencies, type CreateOptions } from './create'
import { STARTERS, type Starter, type StarterFacts } from './starters'

const YES: CreateOptions = {
  name: 'my-app',
  title: undefined,
  framework: undefined,
  isTypeScript: undefined,
  packageManager: undefined,
  // Most tests look at the app alone; the workspace has tests of its own.
  layout: 'standalone',
  rendering: undefined,
  libraries: undefined,
  scheme: undefined,
  hasSampleData: undefined,
  isConfirmed: true,
  isDryRun: false,
}
const ASK: CreateOptions = { ...YES, name: undefined, isConfirmed: false }

/** A starter that writes a package.json and the themes, and keeps what it was told. */
function createTestStarter() {
  const createFiles = vi.fn(({ name, isTypeScript }: StarterFacts) => [
    { path: 'package.json', content: JSON.stringify({ name }) },
    { path: `src/theme/themes.${isTypeScript ? 'ts' : 'js'}`, content: 'export default {}\n' },
  ])
  const starter: Starter = {
    title: 'Test',
    label: 'Test: the test starter',
    ui: 'react',
    renderings: ['isomorphic', 'spa', 'ssg'],
    hasLibraries: true,
    createFiles,
  }
  return { starter, createFiles }
}

/** A starter that renders only isomorphic and SSG apps, and takes no library. */
const BARE: Starter = {
  title: 'Bare',
  label: 'Bare: the bare starter',
  ui: 'react',
  renderings: ['isomorphic', 'ssg'],
  hasLibraries: false,
  createFiles: () => [{ path: 'package.json', content: '{}' }],
}

/** A new, empty folder to run create in. */
const createWorkspace = () => realpathSync(mkdtempSync(join(tmpdir(), 'design-system-create-')))

/** An install that works. */
const runOutsideGit = (): RunResult => ({ status: 0, stdout: '' })

interface Setup {
  isInteractive?: boolean
  answers?: string[]
  run?: (command: string, args: readonly string[], options: RunOptions) => RunResult
  dependencies?: CreateDependencies
}

function setUp({ isInteractive, answers, run = runOutsideGit, dependencies }: Setup = {}) {
  const cwd = createWorkspace()
  const { starter, createFiles } = createTestStarter()
  const test = createTestIo(cwd, { isInteractive, answers, run })
  const create = (options: CreateOptions) =>
    runCreate(options, test.io, {
      starters: { test: starter, bare: BARE },
      userAgent: 'npm/11.4.0 node/v24.1.0 linux x64',
      ...dependencies,
    })
  const listCommands = () => test.commands.map(({ command, args }) => [command, ...args].join(' '))
  return { cwd, createFiles, create, listCommands, getOutput: test.getOutput, test }
}

const read = (path: string) => readFileSync(path, 'utf8')

describe('runCreate', () => {
  it('creates the app with --yes: the files, the install, then the closing message', async () => {
    const { cwd, createFiles, create, listCommands, getOutput, test } = setUp()
    expect(await create(YES)).toBe(0)

    const app = join(cwd, 'my-app')
    expect(read(join(app, 'package.json'))).toBe('{"name":"my-app"}')
    expect(existsSync(join(app, 'src/theme/themes.ts'))).toBe(true)
    expect(createFiles).toHaveBeenCalledWith({
      name: 'my-app',
      packageName: 'my-app',
      title: 'my-app',
      isTypeScript: true,
      rendering: 'isomorphic',
      libraries: [],
      scheme: 'light',
      hasSampleData: false,
      version: APP_PACKAGE_VERSION,
    })
    expect(listCommands()).toEqual(['npm install --ignore-scripts'])
    expect(test.commands[0].options).toEqual({ cwd: app, env: {}, showOutput: true })
    const output = getOutput()
    expect(output).toContain(
      'create will make my-app, a Test app in TypeScript (isomorphic), in ./my-app:'
    )
    expect(output).toContain('Create:\n  package.json\n  src/theme/themes.ts')
    expect(output).toContain('Install:\n  npm install --ignore-scripts')
    expect(output).toContain('Done: my-app is ready. Start it with:\n  cd my-app\n  npm run dev')
    expect(output).toContain('Make the themes your own in src/theme/themes.ts.')
    expect(output).toContain('installation/#fonts')
    expect(output).toContain('npx skills add soroush-tech/gild-ui')
    expect(output).toContain('for any MCP client: https://mcp.gild-ui.soroush.design\n')
  })

  it('says every choice before the files, one a line, the defaults among them', async () => {
    const defaults = setUp()
    expect(await defaults.create(YES)).toBe(0)
    expect(defaults.getOutput()).toContain(`in ./my-app:

  Title              my-app
  Framework          Test: the test starter
  Language           TypeScript
  Package manager    npm
  Repository         Standalone: the app alone
  Rendering          Isomorphic: HTML from the build, then no reload
  Libraries          none
  Color scheme       light, by default
  Sample data pages  no

Create:
`)
    const picked = setUp()
    const options: CreateOptions = {
      ...YES,
      title: 'Shop',
      isTypeScript: false,
      layout: 'workspace',
      rendering: 'spa',
      libraries: ['msw', 'tanstack-query'],
      scheme: 'dark',
      hasSampleData: true,
    }
    expect(await picked.create(options)).toBe(0)
    expect(picked.getOutput()).toContain(`
  Language           JavaScript
  Package manager    npm
  Repository         Workspace: the app in apps/web, with room for more apps and services
  Rendering          SPA: rendered in the browser
  Libraries          TanStack Query: fetching and caching data
                     msw: a mock API in the browser
  Color scheme       dark, by default
  Sample data pages  yes: /items and /items/<id>, from src/data/items
`)
    // What was picked, with no "(recommended)": that is the question's, not the answer's.
    const recommended = { ...BARE, label: 'Bare (recommended): the bare starter' }
    const bare = setUp({ dependencies: { starters: { bare: recommended } } })
    expect(await bare.create(YES)).toBe(0)
    expect(bare.getOutput()).toContain('  Framework          Bare: the bare starter\n')
  })

  it('installs with the package manager that ran it', async () => {
    const { create, listCommands, getOutput } = setUp({
      dependencies: { userAgent: 'pnpm/10.4.1 npm/? node/v24.1.0 linux x64' },
    })
    expect(await create(YES)).toBe(0)
    expect(listCommands()[0]).toBe('pnpm install --ignore-scripts')
    expect(getOutput()).toContain('  cd my-app\n  pnpm dev')
  })

  it('runs no git', async () => {
    const { create, listCommands, test } = setUp()
    expect(await create(YES)).toBe(0)
    expect(listCommands()).toEqual(['npm install --ignore-scripts'])
    expect(test.commands.map(({ command }) => command)).not.toContain('git')
  })

  it('writes in an empty folder', async () => {
    const { cwd, create } = setUp()
    mkdirSync(join(cwd, 'my-app'))
    expect(await create(YES)).toBe(0)
    expect(existsSync(join(cwd, 'my-app/package.json'))).toBe(true)
  })

  it('refuses a folder that holds anything, a file, and a name it cannot use', async () => {
    const { cwd, create, getOutput, listCommands } = setUp()
    mkdirSync(join(cwd, 'full'))
    writeFileSync(join(cwd, 'full/notes.txt'), 'mine')
    writeFileSync(join(cwd, 'file'), 'mine')

    expect(await create({ ...YES, name: 'full' })).toBe(1)
    expect(getOutput()).toContain('The folder full is not empty.')
    expect(read(join(cwd, 'full/notes.txt'))).toBe('mine')

    expect(await create({ ...YES, name: 'file' })).toBe(1)
    expect(getOutput()).toContain('file exists, and is not a folder.')

    for (const name of ['my app', '.hidden', '../up', '-dash', 'a'.repeat(215), 'aB'.repeat(72)]) {
      expect(await create({ ...YES, name })).toBe(1)
      expect(getOutput()).toContain(`${name} is not a name create can use`)
    }
    expect(listCommands()).toEqual([])
  })

  it('keeps the name as typed for the folder, and makes its package name and title from it', async () => {
    const { cwd, createFiles, create, getOutput } = setUp()
    expect(await create({ ...YES, name: 'testApp' })).toBe(0)
    expect(getOutput()).toContain('create will make testApp (package test-app), a Test app')
    expect(createFiles).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'testApp', packageName: 'test-app', title: 'testApp' })
    )
    expect(existsSync(join(cwd, 'testApp/package.json'))).toBe(true)

    expect(await create({ ...YES, name: 'shop', title: ' My Shop ' })).toBe(0)
    expect(getOutput()).toContain('create will make shop, a Test app')
    expect(createFiles).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: 'shop', packageName: 'shop', title: 'My Shop' })
    )
    expect(await create({ ...YES, name: 'blank', title: '  ' })).toBe(0)
    expect(createFiles).toHaveBeenLastCalledWith(expect.objectContaining({ title: 'blank' }))
  })

  it('refuses a title that code or HTML would read as its own', async () => {
    const { cwd, create, getOutput } = setUp()
    for (const title of ['A <b>', 'a `b`', '${x}', 'a\\b', 'line\nbreak']) {
      expect(await create({ ...YES, title })).toBe(1)
      expect(getOutput()).toContain('is not a title create can use')
    }
    expect(existsSync(join(cwd, 'my-app'))).toBe(false)
  })

  it('makes a package name npm takes from a folder name', () => {
    expect(toPackageName('testApp')).toBe('test-app')
    expect(toPackageName('MyShop')).toBe('my-shop')
    expect(toPackageName('app2Go')).toBe('app2-go')
    expect(toPackageName('my-app')).toBe('my-app')
    expect(toPackageName('API')).toBe('api')
  })

  it('takes the new folder away when a write fails', async () => {
    let writes = 0
    const fileSystem: FileSystem = {
      ...nodeFileSystem,
      createFile: (path, content) => {
        writes += 1
        if (writes === 2) throw new Error('the disk is full')
        nodeFileSystem.createFile(path, content)
      },
    }
    const { cwd, create, getOutput, listCommands } = setUp({ dependencies: { fileSystem } })
    expect(await create(YES)).toBe(1)
    expect(getOutput()).toContain('create stopped: the disk is full. my-app was taken away.')
    expect(existsSync(join(cwd, 'my-app'))).toBe(false)
    expect(listCommands()).toEqual([])
  })

  it('takes the new folder away when the install fails, and empties a folder it was given', async () => {
    const run = (command: string, args: readonly string[], options: RunOptions) => {
      writeFileSync(join(options.cwd, 'npm-debug.log'), 'half installed')
      return { status: 1, stdout: '' }
    }
    const created = setUp({ run })
    expect(await created.create(YES)).toBe(1)
    expect(created.getOutput()).toContain(
      'create stopped: the install failed. my-app was taken away.'
    )
    expect(existsSync(join(created.cwd, 'my-app'))).toBe(false)

    const given = setUp({ run })
    mkdirSync(join(given.cwd, 'my-app'))
    expect(await given.create(YES)).toBe(1)
    expect(readdirSync(join(given.cwd, 'my-app'))).toEqual([])
    expect(given.listCommands()).toEqual(['npm install --ignore-scripts'])
  })

  it('says so when it cannot take the app away', async () => {
    const fileSystem: FileSystem = {
      ...nodeFileSystem,
      removeTree: () => {
        throw new Error('busy')
      },
    }
    const { create, getOutput } = setUp({
      run: () => ({ status: 1, stdout: '' }),
      dependencies: { fileSystem },
    })
    expect(await create(YES)).toBe(1)
    expect(getOutput()).toContain('It could not take my-app away: remove that folder yourself.')
  })

  it('prints the plan and exits on --dry-run, asking nothing', async () => {
    const { cwd, create, getOutput, listCommands } = setUp({ isInteractive: true })
    expect(await create({ ...ASK, isDryRun: true })).toBe(0)
    expect(getOutput()).toContain(
      'create will make my-app, a Test app in TypeScript (isomorphic), in ./my-app:'
    )
    expect(getOutput()).toContain('Dry run: nothing was written.')
    expect(getOutput()).not.toContain('?')
    expect(listCommands()).toEqual([])
    expect(existsSync(join(cwd, 'my-app'))).toBe(false)
  })

  it('previews only, with no terminal and no --yes', async () => {
    const { cwd, create, getOutput } = setUp()
    expect(await create(ASK)).toBe(0)
    expect(getOutput()).toContain(
      'Preview only: there is no terminal to answer in. Run again with --yes to create.'
    )
    expect(existsSync(join(cwd, 'my-app'))).toBe(false)
  })

  it('asks what it was not told in a terminal, in its order, typing only the name and title', async () => {
    const { cwd, createFiles, create, getOutput } = setUp({
      isInteractive: true,
      answers: ['', '', 'js', '', '', 'ssg', '', 'dark', 'yes', ''],
    })
    expect(await create({ ...ASK, layout: undefined })).toBe(0)
    const output = getOutput()
    const questions = [
      'App name? (my-app) ',
      'App title? (my-app) ',
      '? Language\n',
      '? Package manager\n',
      '? Repository\n',
      '? Rendering\n',
      '? Framework\n',
      '? Default color scheme\n',
      '? Add sample data pages?\n',
      '? Create it?\n',
    ]
    const positions = questions.map((question) => output.indexOf(question))
    expect(positions.every((position) => position >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    expect(output).toContain('a Test app in JavaScript (SSG), in a workspace, in ./my-app:')
    expect(createFiles).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'my-app',
        isTypeScript: false,
        scheme: 'dark',
        hasSampleData: true,
      })
    )
    expect(existsSync(join(cwd, 'my-app/apps/web/src/theme/themes.js'))).toBe(true)
  })

  it('makes a workspace by default, with the app in apps/web, and installs it from the root', async () => {
    const { cwd, createFiles, create, getOutput, test } = setUp({
      dependencies: { userAgent: 'pnpm/10.4.1 npm/? node/v24.1.0 linux x64' },
    })
    expect(await create({ ...YES, name: 'testApp', layout: undefined })).toBe(0)
    const root = join(cwd, 'testApp')
    expect(createFiles).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'testApp', packageName: '@test-app/web' })
    )
    expect(JSON.parse(read(join(root, 'package.json')))).toMatchObject({ name: 'test-app' })
    expect(read(join(root, 'pnpm-workspace.yaml'))).toBe('packages:\n  - apps/*\n  - services/*\n')
    expect(existsSync(join(root, 'services/.gitkeep'))).toBe(true)
    expect(existsSync(join(root, 'apps/web/src/theme/themes.ts'))).toBe(true)
    expect(test.commands[0].options.cwd).toBe(root)

    const output = getOutput()
    expect(output).toContain(
      'create will make testApp (package test-app), a Test app in TypeScript (isomorphic), in a workspace, in ./testApp:'
    )
    expect(output).toContain('  cd testApp\n  pnpm dev')
    expect(output).toContain('Make the themes your own in apps/web/src/theme/themes.ts.')
  })

  it('takes the name and title it is given, and the choices each start on', async () => {
    const { cwd, createFiles, create } = setUp({
      isInteractive: true,
      answers: [' shop ', ' Shop ', '', '', '', '', ''],
    })
    expect(await create(ASK)).toBe(0)
    expect(createFiles).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'shop',
        title: 'Shop',
        isTypeScript: true,
        scheme: 'light',
        hasSampleData: false,
      })
    )
    expect(existsSync(join(cwd, 'shop/package.json'))).toBe(true)
  })

  it('installs with the package manager picked, once it answers --version', async () => {
    const versions: Record<string, RunResult> = {
      pnpm: { status: 0, stdout: '10.4.1\n' },
      bun: { status: null, stdout: '' },
    }
    const run = (command: string, args: readonly string[]) =>
      args[0] === '--version' ? versions[command] : runOutsideGit()
    const { cwd, create, getOutput, listCommands } = setUp({
      isInteractive: true,
      answers: ['', '', '', 'pnpm', '', '', ''],
      run,
    })
    expect(await create(ASK)).toBe(0)
    expect(listCommands()).toEqual(['pnpm --version', 'pnpm install --ignore-scripts'])
    expect(getOutput()).toContain('  pnpm dev')

    expect(await create({ ...YES, name: 'other', packageManager: 'bun' })).toBe(1)
    expect(getOutput()).toContain(
      'bun is not installed: install it, or pick another package manager.'
    )
    expect(existsSync(join(cwd, 'other'))).toBe(false)
  })

  it('tells a yarn Berry from a classic yarn by its version', async () => {
    let yarnVersion = '4.5.0'
    const run = (command: string, args: readonly string[]) =>
      args[0] === '--version' ? { status: 0, stdout: yarnVersion } : runOutsideGit()
    const { create, test } = setUp({ run })
    expect(await create({ ...YES, packageManager: 'yarn' })).toBe(0)
    expect(test.commands[1]).toMatchObject({
      command: 'yarn',
      args: ['install'],
      options: { env: { YARN_ENABLE_SCRIPTS: 'false' } },
    })
    yarnVersion = '1.22.22'
    expect(await create({ ...YES, name: 'classic', packageManager: 'yarn' })).toBe(0)
    expect(test.commands.at(-1)).toMatchObject({
      command: 'yarn',
      args: ['install', '--ignore-scripts'],
    })
  })

  it('asks for the libraries by job, after the framework: data, state, then the rest', async () => {
    const { createFiles, create, getOutput } = setUp({
      isInteractive: true,
      answers: ['', '', '', '', '', '', 'swr', 'jotai', 'react-hook-form,msw', '', '', ''],
    })
    expect(await create(ASK)).toBe(0)
    const output = getOutput()
    const questions = ['? Framework\n', '? Data fetching\n', '? State management\n', '? More\n']
    const positions = questions.map((question) => output.indexOf(question))
    expect(positions.every((position) => position >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    expect(output).not.toContain('? Libraries')
    // In the order create offers them, not the order they were picked.
    expect(createFiles).toHaveBeenCalledWith(
      expect.objectContaining({ libraries: ['swr', 'msw', 'jotai', 'react-hook-form'] })
    )
  })

  it('takes no library when each job is left on None', async () => {
    const { createFiles, create } = setUp({ isInteractive: true, answers: [] })
    expect(await create(ASK)).toBe(0)
    expect(createFiles).toHaveBeenCalledWith(expect.objectContaining({ libraries: [] }))
  })

  it('offers an SSG app no library, and refuses one given, or two that hold global state', async () => {
    const { cwd, createFiles, create, getOutput } = setUp({
      isInteractive: true,
      answers: ['', '', '', '', 'ssg', '', '', ''],
    })
    expect(await create(ASK)).toBe(0)
    expect(getOutput()).not.toContain('? Libraries')
    expect(createFiles).toHaveBeenCalledWith(expect.objectContaining({ libraries: [] }))

    const ssg = { ...YES, name: 'static', rendering: 'ssg' as const, libraries: ['msw' as const] }
    expect(await create(ssg)).toBe(1)
    expect(getOutput()).toContain('An SSG app has no JavaScript in the browser')
    const both = { ...YES, name: 'both', libraries: ['zustand' as const, 'jotai' as const] }
    expect(await create(both)).toBe(1)
    expect(getOutput()).toContain('both hold global state: pick one.')
    expect(existsSync(join(cwd, 'static'))).toBe(false)
    expect(existsSync(join(cwd, 'both'))).toBe(false)
  })

  it('writes nothing without a yes', async () => {
    const { cwd, create, getOutput, listCommands } = setUp({ isInteractive: true, answers: ['no'] })
    const options = {
      ...ASK,
      name: 'my-app',
      title: 'my-app',
      isTypeScript: true,
      packageManager: 'npm' as const,
      rendering: 'spa' as const,
      libraries: [],
      scheme: 'light' as const,
      hasSampleData: false,
    }
    expect(await create(options)).toBe(0)
    expect(getOutput()).toContain('Nothing was written.')
    expect(listCommands()).toEqual([])
    expect(existsSync(join(cwd, 'my-app'))).toBe(false)
  })

  it('takes the starter --framework names, and refuses one it does not have', async () => {
    const { cwd, create, getOutput } = setUp()
    expect(await create({ ...YES, framework: 'bare' })).toBe(0)
    expect(getOutput()).toContain('a Bare app')
    expect(getOutput()).not.toContain('Make the themes your own')
    expect(readdirSync(join(cwd, 'my-app'))).toEqual(['package.json'])

    for (const framework of ['next', 'toString', '__proto__']) {
      expect(await create({ ...YES, name: 'other', framework })).toBe(1)
      expect(getOutput()).toContain(`create has no starter for ${framework}. It has: test, bare.`)
    }
    expect(existsSync(join(cwd, 'other'))).toBe(false)
  })

  it('asks for the framework after the rendering, of the ones that render it', async () => {
    const spa = setUp({ isInteractive: true, answers: ['', '', '', '', 'spa', '', '', ''] })
    expect(await spa.create(ASK)).toBe(0)
    expect(spa.getOutput()).not.toContain('? Framework')
    expect(spa.getOutput()).toContain('a Test app in TypeScript (SPA)')

    const { cwd, createFiles, create, getOutput } = setUp({
      isInteractive: true,
      answers: ['', '', '', '', '', 'bare', '', '', ''],
    })
    expect(await create(ASK)).toBe(0)
    const output = getOutput()
    // Bare takes no library, so there is no question for them.
    expect(output).not.toContain('? Libraries')
    expect(output).toContain('a Bare app in TypeScript (isomorphic)')
    expect(createFiles).not.toHaveBeenCalled()
    expect(readdirSync(join(cwd, 'my-app'))).toEqual(['package.json'])
  })

  it('offers the renderings of the framework given, and refuses another one', async () => {
    const asked = setUp({ isInteractive: true, answers: ['', '', '', '', 'spa'] })
    await expect(asked.create({ ...ASK, framework: 'bare' })).rejects.toThrow(
      'Rendering offers no spa'
    )
    const { cwd, create, getOutput } = setUp({
      isInteractive: true,
      answers: ['', '', '', '', 'ssg', '', '', ''],
    })
    expect(await create({ ...ASK, framework: 'bare' })).toBe(0)
    expect(getOutput()).not.toContain('? Framework')
    expect(getOutput()).toContain('a Bare app in TypeScript (SSG)')

    expect(await create({ ...YES, name: 'spa', framework: 'bare', rendering: 'spa' })).toBe(1)
    // It names the starter that does.
    expect(getOutput()).toContain(
      'Bare does not render spa: it renders isomorphic or ssg. --framework test does.'
    )
    expect(await create({ ...YES, name: 'mocked', framework: 'bare', libraries: ['msw'] })).toBe(1)
    expect(getOutput()).toContain('Bare takes no library yet: leave out --with.')
    expect(await create({ ...YES, name: 'none', framework: 'bare', libraries: [] })).toBe(0)
    const astro = setUp({ dependencies: { starters: { astro: { ...BARE, title: 'Astro' } } } })
    expect(await astro.create(YES)).toBe(0)
    expect(astro.getOutput()).toContain('create will make my-app, an Astro app in TypeScript')
    expect(existsSync(join(cwd, 'spa'))).toBe(false)
    expect(existsSync(join(cwd, 'mocked'))).toBe(false)
  })

  describe('the UI', () => {
    const vueSetUp = (setup: Setup = {}) => {
      const { starter, createFiles } = createTestStarter()
      const vue: Starter = {
        ...starter,
        title: 'Vue Test',
        ui: 'vue',
        renderings: ['isomorphic', 'ssr'],
      }
      const test = setUp({ ...setup, dependencies: { starters: { test: BARE, vue } } })
      return { ...test, createFiles }
    }

    it("asks for the UI, then offers that UI's frameworks and libraries", async () => {
      const { createFiles, create, getOutput } = vueSetUp({
        isInteractive: true,
        answers: ['', '', 'vue', '', '', '', 'tanstack-query', 'pinia', 'vee-validate', '', ''],
      })
      expect(await create(ASK)).toBe(0)
      const output = getOutput()
      expect(output).toContain('? UI\n')
      expect(output).not.toContain('? Framework')
      expect(output).toContain('a Vue Test app in TypeScript (isomorphic)')
      expect(createFiles).toHaveBeenCalledWith(
        expect.objectContaining({ libraries: ['tanstack-query', 'pinia', 'vee-validate'] })
      )
    })

    it('takes the first framework of --ui, and refuses a --ui the framework is not written in', async () => {
      const { create, getOutput } = vueSetUp()
      expect(await create({ ...YES, ui: 'vue' })).toBe(0)
      expect(getOutput()).toContain('a Vue Test app')
      expect(await create({ ...YES, name: 'other', framework: 'test', ui: 'vue' })).toBe(1)
      expect(getOutput()).toContain(
        '--framework test writes a React app, not a Vue one: leave out --ui, or pick another framework. A Vue app is vue.'
      )
      expect(await create({ ...YES, name: 'zustand', ui: 'vue', libraries: ['zustand'] })).toBe(1)
      expect(getOutput()).toContain('zustand is a library of React apps, and this is a Vue app')
    })

    it('says when it has no starter of the UI', async () => {
      const { create, getOutput } = setUp()
      expect(await create({ ...YES, ui: 'vue' })).toBe(1)
      expect(getOutput()).toContain('create has no starter for a Vue app.')
      expect(await create({ ...YES, framework: 'test', ui: 'vue' })).toBe(1)
      expect(getOutput()).toContain('pick another framework.\n')
    })
  })

  describe('--tag', () => {
    const NPM: PackageVersions = {
      distTags: { latest: '0.0.0', alpha: '0.1.0-alpha.4' },
      versions: ['0.0.0', '0.1.0-alpha.4', '0.1.0'],
    }
    const readVersions = vi.fn(async () => NPM)
    const readApp = (cwd: string) => JSON.parse(read(join(cwd, 'my-app', 'package.json')))

    it.each(Object.keys(STARTERS))(
      'writes the version of the tag on npm exactly, for every Gild UI package of a %s app',
      async (framework) => {
        const { cwd, create, getOutput } = setUp({
          dependencies: { starters: STARTERS, readVersions },
        })
        expect(await create({ ...YES, framework, tag: 'alpha' })).toBe(0)
        const { dependencies } = readApp(cwd)
        const appPackage = STARTERS[framework].ui === 'vue' ? '@gild-ui/vue' : '@gild-ui/react'
        expect(dependencies[appPackage]).toBe('0.1.0-alpha.4')
        expect(dependencies['@gild-ui/core']).toBe('0.1.0-alpha.4')
        expect(getOutput()).toContain('  Gild UI            0.1.0-alpha.4, the alpha on npm\n')
      }
    )

    it('writes a stable version with a caret, and a version given exactly as it is', async () => {
      const stable = setUp({ dependencies: { starters: STARTERS, readVersions } })
      expect(await stable.create({ ...YES, tag: '0.1.0' })).toBe(0)
      expect(readApp(stable.cwd).dependencies['@gild-ui/react']).toBe('^0.1.0')
      expect(stable.getOutput()).toContain('  Gild UI            ^0.1.0\n')
      const { createFiles, create } = setUp({ dependencies: { readVersions } })
      expect(await create({ ...YES, tag: '0.1.0-alpha.4', isDryRun: true })).toBe(0)
      expect(createFiles).toHaveBeenCalledWith(
        expect.objectContaining({ version: '0.1.0-alpha.4' })
      )
    })

    it('shows no version row without --tag, and reads no registry', async () => {
      const read = vi.fn(async () => NPM)
      const { create, getOutput } = setUp({ dependencies: { readVersions: read } })
      expect(await create(YES)).toBe(0)
      expect(getOutput()).not.toContain('Gild UI  ')
      expect(read).not.toHaveBeenCalled()
    })

    it('writes nothing, asks nothing and installs nothing when npm has no such version or cannot be read', async () => {
      const offline = async () => {
        throw new TypeError('fetch failed', { cause: new Error('getaddrinfo ENOTFOUND') })
      }
      const cases: [CreateOptions, CreateDependencies, string][] = [
        [
          { ...ASK, tag: 'rc' },
          { readVersions },
          '@gild-ui/react has no rc version on npm (its tags: latest, alpha). Nothing was written.\n',
        ],
        [
          { ...YES, tag: '0.1.0-alpha.9' },
          { readVersions },
          '@gild-ui/react 0.1.0-alpha.9 is not on npm. Nothing was written.\n',
        ],
        [
          { ...YES, tag: 'alpha' },
          { readVersions: offline },
          'create could not read the versions of @gild-ui/react from the npm registry: getaddrinfo ENOTFOUND. Nothing was written: check the connection, or run it without --tag.\n',
        ],
      ]
      for (const [options, dependencies, message] of cases) {
        const { cwd, create, getOutput, listCommands } = setUp({
          isInteractive: true,
          dependencies,
        })
        expect(await create(options)).toBe(1)
        expect(getOutput()).toBe(message)
        expect(listCommands()).toEqual([])
        expect(readdirSync(cwd)).toEqual([])
      }
    })
  })

  it('says when it has no starter at all', async () => {
    const cwd = createWorkspace()
    const { io, getOutput } = createTestIo(cwd)
    expect(await runCreate(YES, io, { starters: {} })).toBe(1)
    expect(getOutput()).toBe('create has no starter for any framework. It has: none yet.\n')
    expect(await runCreate({ ...YES, framework: 'remix' }, io)).toBe(1)
    expect(getOutput()).toContain(
      'create has no starter for remix. It has: vike, astro, react-router, next, vike-vue, vue-router, astro-vue, nuxt.'
    )
  })
})
