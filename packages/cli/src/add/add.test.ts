// @vitest-environment node
import {
  cpSync,
  existsSync,
  rmSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { nodeFileSystem } from '../apply/fileSystem'
import { listAppFiles } from '../detect/detect'
import { runInit } from '../init'
import { createProvidersSource } from '../templates/templates'
import { createTestApp, createTestIo, VITE_ROOT } from '../testApp'
import { runAdd, type AddOptions } from './add'

const INIT_OPTIONS = { isConfirmed: true, isDryRun: false, scheme: undefined }
const DESIGN_SYSTEM = { peerDependencies: { react: '^19.2.8' } }
const YES = { isConfirmed: true, isDryRun: false }
const REACT_APP = JSON.stringify({
  name: 'test-app',
  dependencies: { react: '^19.3.0', 'react-dom': '^19.3.0' },
})

/** Lists `dependencies` in the app's package.json, as an install does. */
function addDependencies(root: string, dependencies: Record<string, string>): void {
  const path = join(root, 'package.json')
  const packageJson = JSON.parse(readFileSync(path, 'utf8'))
  packageJson.dependencies = { ...packageJson.dependencies, ...dependencies }
  writeFileSync(path, JSON.stringify(packageJson))
}

/** A copy of `fixtures/<name>` that init has set up, with Gild UI listed as its install would. */
async function createInitApp(name: string, appPackage = '@gild-ui/react'): Promise<string> {
  const root = realpathSync(mkdtempSync(join(tmpdir(), `add-${name}-`)))
  cpSync(join(import.meta.dirname, `../../fixtures/${name}`), root, { recursive: true })
  mkdirSync(join(root, '.git'))
  const { io } = createTestIo(root)
  expect(await runInit(INIT_OPTIONS, io, DESIGN_SYSTEM)).toBe(0)
  addDependencies(root, { [appPackage]: '^0.4.0' })
  return root
}

/** A client-rendered Vite app that init has set up, in TypeScript or JavaScript. */
async function createViteApp(files: Record<string, string> = {}): Promise<string> {
  const root = createTestApp({
    'package.json': REACT_APP,
    'src/main.tsx': VITE_ROOT,
    'tsconfig.json': '{}',
    ...files,
  })
  const { io } = createTestIo(root)
  expect(await runInit(INIT_OPTIONS, io, DESIGN_SYSTEM)).toBe(0)
  addDependencies(root, { '@gild-ui/react': '^0.4.0', vite: '^8.0.0' })
  return root
}

async function add(root: string, options: Partial<AddOptions> & { name: string | undefined }) {
  const test = createTestIo(root)
  const code = await runAdd({ ...YES, ...options }, test.io)
  return { code, output: test.getOutput(), commands: test.commands }
}

const read = (root: string, path: string) => readFileSync(join(root, path), 'utf8')

describe('add, one test per recipe on an app init set up', () => {
  it('tanstack-query: writes the query client, wraps the tree in Providers, installs, and a second run changes nothing', async () => {
    const root = await createInitApp('react-router-app')
    const before = listAppFiles(root)
    const { code, output, commands } = await add(root, { name: 'tanstack-query' })
    expect(code).toBe(0)
    expect(listAppFiles(root).filter((path) => !before.includes(path))).toEqual([
      'app/data/queryClient.ts',
    ])
    expect(read(root, 'app/data/queryClient.ts')).toContain('export function getQueryClient()')
    const providers = read(root, 'app/theme/Providers.ts')
    expect(providers).toContain(
      "import themes from './themes'\nimport { QueryClientProvider } from '@tanstack/react-query'\nimport { getQueryClient } from '../data/queryClient'\n"
    )
    expect(providers).toContain(
      '    createElement(QueryClientProvider, { client: getQueryClient() }, children)\n  )'
    )
    expect(commands).toEqual([
      {
        command: 'npm',
        args: [
          'install',
          expect.stringMatching(/^@tanstack\/react-query@\^\d/),
          '--ignore-scripts',
        ],
        options: { cwd: root, env: {}, showOutput: true },
      },
    ])
    expect(output).toContain('add will add TanStack Query to this app:')
    expect(output).toContain('Done: TanStack Query is added.\n\nNext:\n  - Read data with a query')
    expect(output).not.toContain('Still left to you')

    addDependencies(root, { '@tanstack/react-query': '^5.0.0' })
    const again = await add(root, { name: 'tanstack-query' })
    expect(again).toMatchObject({ code: 3, commands: [] })
    expect(again.output).toBe('add has nothing to change: this app has TanStack Query already.\n')
    expect(read(root, 'app/theme/Providers.ts')).toBe(providers)
  })

  it('swr: installs it, and writes nothing', async () => {
    const root = await createInitApp('next-app')
    const before = listAppFiles(root)
    const { code, commands, output } = await add(root, { name: 'swr' })
    expect(code).toBe(0)
    expect(listAppFiles(root)).toEqual(before)
    expect(commands[0].args).toEqual([
      'install',
      expect.stringMatching(/^swr@\^\d/),
      '--ignore-scripts',
    ])
    expect(output).toContain("Read data with useSWR(key, fetcher): import useSWR from 'swr'.")
  })

  it('msw: writes the mock API and .env, installs it for development, and leaves its start to you', async () => {
    const root = await createInitApp('vike-react-app')
    const { code, commands, output } = await add(root, { name: 'msw' })
    expect(code).toBe(2)
    for (const path of ['handlers', 'browser', 'server', 'start']) {
      expect(existsSync(join(root, `mocks/${path}.ts`))).toBe(true)
    }
    // No Vitest in the app: no setup of its tests.
    expect(existsSync(join(root, 'mocks/setupTests.ts'))).toBe(false)
    expect(read(root, '.env')).toBe(
      "# The mock API in mocks answers in the browser while this is true. Set it to false once\n# the app's own API answers.\nVITE_MSW=true\n"
    )
    expect(commands[0].args).toEqual([
      'install',
      '--save-dev',
      expect.stringMatching(/^msw@\^\d/),
      '--ignore-scripts',
    ])
    expect(output).toContain(
      "Still left to you:\n  - Serve the mock API's worker from Vite: in vite.config, import { msw } from 'msw/vite'"
    )
    expect(output).toContain('await startMocks(), of mocks/start, in the code that renders it')
    expect(output).not.toContain('setupTests')
  })

  it('zustand: writes the store', async () => {
    const root = await createInitApp('vike-app')
    const { code, output } = await add(root, { name: 'zustand' })
    expect(code).toBe(0)
    expect(read(root, 'state/counter.ts')).toContain(
      'export const useCounter = create<CounterState>()'
    )
    expect(output).toContain('from state/counter.ts')
  })

  it('jotai: writes the atom', async () => {
    const root = await createInitApp('next-app')
    expect((await add(root, { name: 'jotai' })).code).toBe(0)
    expect(read(root, 'state/counter.ts')).toContain('export const countAtom = atom(0)')
  })

  it('redux-toolkit: writes the store, wraps the tree in Providers, and installs both packages', async () => {
    const root = await createInitApp('vike-react-app')
    const { code, commands } = await add(root, { name: 'redux-toolkit' })
    expect(code).toBe(0)
    expect(read(root, 'state/store.ts')).toContain('export const store = configureStore(')
    const providers = read(root, 'theme/Providers.ts')
    expect(providers).toContain(
      "import { Provider as StoreProvider } from 'react-redux'\nimport { store } from '../state/store'\n"
    )
    expect(providers).toContain('createElement(StoreProvider, { store }, children)')
    expect(commands[0].args).toEqual([
      'install',
      expect.stringMatching(/^@reduxjs\/toolkit@/),
      expect.stringMatching(/^react-redux@/),
      '--ignore-scripts',
    ])
  })

  it('react-hook-form: writes the form, a client component in Next.js, and installs it with Zod and the resolvers', async () => {
    const root = await createInitApp('next-app')
    const { code, commands, output } = await add(root, { name: 'react-hook-form' })
    expect(code).toBe(0)
    const form = read(root, 'components/MessageForm.tsx')
    expect(form.startsWith("'use client'\n\nimport { useState } from 'react'")).toBe(true)
    expect(form).toContain('export function MessageForm()')
    expect(commands[0].args).toHaveLength(5)
    expect(output).toContain('import { MessageForm } from components/MessageForm.tsx')
  })
})

describe('add on a client-rendered Vite app', () => {
  it('writes the JavaScript of a recipe in an app with no tsconfig.json, in src', async () => {
    const root = createTestApp({
      'package.json': REACT_APP,
      'src/main.jsx': VITE_ROOT.replace('!', ''),
    })
    expect(await runInit(INIT_OPTIONS, createTestIo(root).io, DESIGN_SYSTEM)).toBe(0)
    addDependencies(root, { '@gild-ui/react': '^0.4.0' })
    expect((await add(root, { name: 'zustand' })).code).toBe(0)
    const store = read(root, 'src/state/counter.js')
    expect(store).toContain('export const useCounter = create((set) => ({')
    expect(store).not.toContain('interface')
    addDependencies(root, { vite: '^8.0.0' })
    const { output } = await add(root, { name: 'msw', isDryRun: true })
    expect(output).toContain('  src/mocks/start.js\n')
  })

  it("writes msw's test setup in an app of Vitest, and leaves out the plugin's line once vite.config has it", async () => {
    const root = await createViteApp({ 'vite.config.ts': "import { msw } from 'msw/vite'\n" })
    addDependencies(root, { vitest: '^5.0.0' })
    const { code, output } = await add(root, { name: 'msw' })
    expect(code).toBe(2)
    expect(read(root, 'src/mocks/setupTests.ts')).toContain('server.listen(')
    expect(read(root, '.env')).toContain('The mock API in src/mocks answers')
    expect(output).toContain(
      "Let the tests use the mock API: add './src/mocks/setupTests.ts' to test.setupFiles in vitest.config."
    )
    expect(output).not.toContain("Serve the mock API's worker")
  })

  it('leaves a .env of the app as it is: the line to add, or nothing once it has it', async () => {
    const root = await createViteApp({ '.env': 'API_URL=/api\n' })
    const { output } = await add(root, { name: 'msw', isDryRun: true })
    expect(output).toContain('Add VITE_MSW=true to .env')
    writeFileSync(join(root, '.env'), 'VITE_MSW=false\n')
    expect((await add(root, { name: 'msw', isDryRun: true })).output).not.toContain(
      'Add VITE_MSW=true'
    )
  })

  it('never overwrites a file of the app, and then leaves Providers as they are, with the lines to add', async () => {
    const root = await createViteApp({ 'src/state/store.ts': 'export const store = {}\n' })
    const providers = read(root, 'src/theme/Providers.ts')
    const { code, output } = await add(root, { name: 'redux-toolkit' })
    expect(code).toBe(2)
    expect(read(root, 'src/state/store.ts')).toBe('export const store = {}\n')
    expect(read(root, 'src/theme/Providers.ts')).toBe(providers)
    expect(output).toContain('Skip:\n  src/state/store.ts: exists, and add leaves it as it is')
    expect(output).toContain(
      "src/state/store.ts is not the file add writes, so add leaves src/theme/Providers.ts as it is. Where the app renders its tree inside the providers:\n\nimport { Provider as StoreProvider } from 'react-redux'\nimport { store } from '../state/store.ts'\n\nand wrap the tree: <Provider store={store}>...</Provider>"
    )
  })

  it('leaves Providers of another shape as they are, with the lines to add', async () => {
    const root = await createViteApp()
    const path = join(root, 'src/theme/Providers.ts')
    writeFileSync(
      path,
      readFileSync(path, 'utf8').replace('    children\n', '    wrap(children),\n    children\n')
    )
    const { code, output } = await add(root, { name: 'tanstack-query' })
    expect(code).toBe(2)
    expect(output).toContain(
      'src/theme/Providers.ts is not the standard shape, so add leaves it as it is.'
    )
  })

  it('prints the lines to add, with the path from the root, in an app with no Providers of init', async () => {
    const root = createTestApp({
      'package.json': JSON.stringify({ dependencies: { '@gild-ui/react': '^0.4.0' } }),
    })
    const { code, output } = await add(root, { name: 'tanstack-query' })
    expect(code).toBe(2)
    expect(read(root, 'data/queryClient.js')).toContain('getQueryClient')
    expect(output).toContain(
      "add found no Providers of init (theme/Providers) to edit. Where the app renders its tree inside the providers:\n\nimport { QueryClientProvider } from '@tanstack/react-query'\nimport { getQueryClient } from 'data/queryClient'\n"
    )
  })

  it('finds a provider imported in double quotes, as a formatter leaves it', async () => {
    const root = await createViteApp()
    const path = join(root, 'src/theme/Providers.ts')
    const source = readFileSync(path, 'utf8')
    writeFileSync(path, `${source}import { Provider } from "react-redux"\n`)
    const { code } = await add(root, { name: 'redux-toolkit' })
    expect(code).toBe(0)
    expect(readFileSync(path, 'utf8')).not.toContain('StoreProvider')
  })

  it("puts its code in src, and the provider in Providers, by the app's import style", async () => {
    const root = createTestApp({
      'package.json': JSON.stringify({
        packageManager: 'pnpm@10.1.0',
        dependencies: { '@gild-ui/react': '^0.4.0' },
      }),
      'tsconfig.json': '{}',
      'src/theme/Providers.ts': createProvidersSource({
        isTypeScript: true,
        scheme: 'light',
        themesImport: './themes.js',
      }),
      // init's Providers of another part of the app: the one nearest to the root is the app's.
      'src/admin/theme/Providers.ts': createProvidersSource({
        isTypeScript: true,
        scheme: 'light',
        themesImport: './themes',
      }),
    })
    const { code, commands } = await add(root, { name: 'tanstack-query' })
    expect(code).toBe(0)
    expect(read(root, 'src/theme/Providers.ts')).toContain(
      "import { getQueryClient } from '../data/queryClient.js'"
    )
    expect(commands[0].command).toBe('pnpm')
  })

  it('puts the code of an app of React Router with no Providers in app', async () => {
    const root = createTestApp({
      'package.json': JSON.stringify({
        dependencies: { '@gild-ui/react': '^0.4.0' },
        devDependencies: { '@react-router/dev': '^8.0.0', '@tanstack/react-query': '^5.0.0' },
      }),
    })
    expect((await add(root, { name: 'tanstack-query' })).code).toBe(2)
    expect(existsSync(join(root, 'app/data/queryClient.js'))).toBe(true)
  })

  it('puts the code of an app with a src folder and no Providers in src', async () => {
    const root = createTestApp({
      'package.json': JSON.stringify({
        dependencies: { '@gild-ui/react': '^0.4.0', '@tanstack/react-query': '^5.0.0' },
      }),
      'src/main.js': '',
    })
    expect((await add(root, { name: 'tanstack-query' })).code).toBe(2)
    expect(existsSync(join(root, 'src/data/queryClient.js'))).toBe(true)
  })
})

describe('add on a Nuxt app init set up', () => {
  it('pinia: installs Pinia in the plugins module of app/theme, which the Nuxt plugin installs', async () => {
    const root = await createInitApp('nuxt-app', '@gild-ui/vue')
    const { code, output } = await add(root, { name: 'pinia' })
    expect(code).toBe(0)
    expect(read(root, 'app/state/counter.ts')).toContain("defineStore('counter'")
    expect(read(root, 'app/theme/plugins.ts')).toContain('  app.use(createPinia())\n  return app')
    expect(output).toContain('from app/state/counter.ts')
  })

  it("msw: takes Nuxt's Vite, writes the plugin that starts the mock API, and leaves its worker to you", async () => {
    const root = await createInitApp('nuxt-app', '@gild-ui/vue')
    const { code, output } = await add(root, { name: 'msw' })
    expect(code).toBe(2)
    expect(read(root, 'app/plugins/msw.client.ts')).toContain(
      "import { startMocks } from '../mocks/start'"
    )
    expect(read(root, 'app/mocks/start.ts')).toContain('VITE_MSW')
    expect(output).toContain("Copy the mock API's worker into public/, which Nuxt serves")
    expect(output).not.toContain('Start the mock API before the app renders')
    expect(output).not.toContain('msw/vite')
  })
})

describe('add on a Vue app init set up', () => {
  /** A copy of fixtures/vike-vue-app that init has set up, with the Vue package listed. */
  async function createVueApp(): Promise<string> {
    const root = await createInitApp('vike-vue-app', '@gild-ui/vue')
    addDependencies(root, { vite: '^8.0.0' })
    return root
  }

  it('pinia: writes the store, installs Pinia in the plugins module, and a second run changes nothing', async () => {
    const root = await createVueApp()
    const { code, commands, output } = await add(root, { name: 'pinia' })
    expect(code).toBe(0)
    expect(read(root, 'state/counter.ts')).toContain("defineStore('counter'")
    expect(read(root, 'theme/plugins.ts')).toContain(
      "import type { App } from 'vue'\nimport { createPinia } from 'pinia'\n"
    )
    expect(read(root, 'theme/plugins.ts')).toContain('  app.use(createPinia())\n  return app')
    expect(commands[0].args).toEqual([
      'install',
      expect.stringMatching(/^pinia@\^\d/),
      '--ignore-scripts',
    ])
    expect(output).toContain('const counter = useCounterStore(), from state/counter.ts')
    addDependencies(root, { pinia: '^4.0.0' })
    expect((await add(root, { name: 'pinia' })).code).toBe(3)
  })

  it("tanstack-query: writes the query client of Vue's binding, and its plugin, with what it reads", async () => {
    const root = await createVueApp()
    const { code, commands, output } = await add(root, { name: 'tanstack-query' })
    expect(code).toBe(0)
    expect(read(root, 'data/queryClient.ts')).toContain(
      "import { QueryClient } from '@tanstack/vue-query'"
    )
    expect(read(root, 'theme/plugins.ts')).toContain(
      "import { VueQueryPlugin } from '@tanstack/vue-query'\nimport { getQueryClient } from '../data/queryClient'\n"
    )
    expect(commands[0].args[1]).toMatch(/^@tanstack\/vue-query@\^\d/)
    expect(output).toContain('of @tanstack/vue-query. theme/plugins.ts gives every component')
  })

  it('vee-validate: writes the form component, and msw: leaves its start in vike-vue to you', async () => {
    const root = await createVueApp()
    const form = await add(root, { name: 'vee-validate' })
    expect(form.code).toBe(0)
    expect(read(root, 'components/MessageForm.vue')).toContain(
      "import { useForm } from 'vee-validate'"
    )
    expect(form.output).toContain('import MessageForm from components/MessageForm.vue')
    const mocks = await add(root, { name: 'msw' })
    expect(mocks.code).toBe(2)
    expect(mocks.output).toContain("vike-vue's +onBeforeRenderClient, or the root of a Vue app")
  })

  it('leaves a plugins module of another shape, one it cannot find, or one whose client is not its own, with the lines', async () => {
    const root = await createVueApp()
    mkdirSync(join(root, 'data'))
    writeFileSync(join(root, 'data/queryClient.ts'), 'export const mine = 1\n')
    const theirs = await add(root, { name: 'tanstack-query', isDryRun: true })
    expect(theirs.output).toContain(
      'data/queryClient.ts is not the file add writes, so add leaves theme/plugins.ts as it is.'
    )
    expect(theirs.output).toContain(
      'and install it: app.use(VueQueryPlugin, { queryClient: getQueryClient() })'
    )
    writeFileSync(
      join(root, 'theme/plugins.ts'),
      `${read(root, 'theme/plugins.ts')}// return app\n  return app\n`
    )
    const other = await add(root, { name: 'pinia', isDryRun: true })
    expect(other.output).toContain(
      'theme/plugins.ts is not the standard shape, so add leaves it as it is.'
    )
    rmSync(join(root, 'theme/plugins.ts'))
    const none = await add(root, { name: 'pinia', isDryRun: true })
    expect(none.output).toContain('add found no plugins module of init (theme/plugins) to edit.')
    expect(none.output).toContain(
      "import { createPinia } from 'pinia'\n\nand install it: app.use(createPinia())"
    )
    const query = await add(root, { name: 'tanstack-query', isDryRun: true })
    expect(query.output).toContain("import { getQueryClient } from 'data/queryClient'")
  })

  it('refuses a library of React on a Vue app, and one of Vue on a React app', async () => {
    const root = await createVueApp()
    expect(await add(root, { name: 'zustand' })).toMatchObject({
      code: 1,
      output:
        'zustand is a library of React apps, and vike-vue-app is a Vue app, which takes tanstack-query, msw, pinia, vee-validate. add changes nothing.\n',
    })
    const react = await createInitApp('vike-react-app')
    expect((await add(react, { name: 'pinia' })).output).toContain(
      'Pinia is a library of Vue apps, and vike-react-app is a React app'
    )
  })
})

describe('add refuses', () => {
  it('no name, or one it does not know, listing the libraries', async () => {
    const root = createTestApp()
    const none = await add(root, { name: undefined })
    expect(none.code).toBe(1)
    expect(none.output).toMatch(/^add takes the name of the library to add\. It takes one of:\n/)
    expect(none.output).toContain('  tanstack-query   TanStack Query: fetching and caching data\n')
    const unknown = await add(root, { name: 'redux' })
    expect(unknown.code).toBe(1)
    expect(unknown.output).toMatch(/^add has no library redux\. It takes one of:\n/)
    expect((await add(root, { name: 'toString' })).code).toBe(1)
  })

  it('a folder with no package.json', async () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'add-empty-')))
    expect(await add(root, { name: 'swr' })).toMatchObject({
      code: 1,
      output: "There is no package.json in this folder. Run add in your app's folder.\n",
    })
  })

  it('an app without Gild UI, pointing to init', async () => {
    const root = createTestApp({ 'src/main.tsx': VITE_ROOT })
    const before = listAppFiles(root)
    expect(await add(root, { name: 'zustand' })).toMatchObject({
      code: 1,
      output:
        'add found no Gild UI in test-app (@gild-ui/react in its package.json). Set Gild UI up first, then add the library: npx @gild-ui/cli init\n',
      commands: [],
    })
    expect(listAppFiles(root)).toEqual(before)
  })

  it('msw in an app that does not build with Vite', async () => {
    const root = await createInitApp('next-app')
    expect(await add(root, { name: 'msw' })).toMatchObject({
      code: 1,
      output:
        "The mock API of msw is served by Vite's plugin (msw/vite) and turned on by VITE_MSW, and next-app does not build with Vite, so add changes nothing.\n",
    })
  })

  it('the form in an app of React Native, which has no @gild-ui/react', async () => {
    const root = createTestApp({
      'package.json': JSON.stringify({ dependencies: { '@gild-ui/react-hybrid': '^0.4.0' } }),
    })
    expect(await add(root, { name: 'react-hook-form' })).toMatchObject({
      code: 1,
      output:
        'The form of React Hook Form + Zod is drawn with @gild-ui/react, which this app does not have (it is on @gild-ui/react-hybrid), so add changes nothing.\n',
    })
    // A library with no component of its own goes into such an app.
    expect((await add(root, { name: 'jotai', isDryRun: true })).code).toBe(0)
  })

  it('a second library of one job', async () => {
    const root = createTestApp({
      'package.json': JSON.stringify({
        name: 'shop',
        dependencies: { '@gild-ui/react': '^0.4.0', '@reduxjs/toolkit': '^2.0.0' },
      }),
    })
    expect(await add(root, { name: 'zustand' })).toMatchObject({
      code: 1,
      output:
        'Redux Toolkit and zustand both hold global state, and shop has Redux Toolkit: an app takes one of them, so add changes nothing.\n',
    })
  })
})

describe("add in a workspace's root", () => {
  it('works on the one app on Gild UI in it', async () => {
    const root = createTestApp({
      'package.json': JSON.stringify({ name: 'shop', workspaces: ['apps/*'] }),
      'apps/web/package.json': JSON.stringify({
        name: '@shop/web',
        dependencies: { '@gild-ui/react': '^0.4.0' },
      }),
      'apps/api/package.json': JSON.stringify({ name: '@shop/api' }),
    })
    const { code, output } = await add(root, { name: 'jotai' })
    expect(code).toBe(0)
    expect(output).toMatch(
      /^This is a workspace's root: add works on the app in apps\/web\.\n\nadd will add Jotai to @shop\/web:/
    )
    expect(existsSync(join(root, 'apps/web/state/counter.js'))).toBe(true)
  })

  it('refuses more than one, and one with none says to set Gild UI up', async () => {
    const two = createTestApp({
      'package.json': JSON.stringify({ workspaces: ['apps/*'] }),
      'apps/web/package.json': JSON.stringify({ dependencies: { '@gild-ui/react': '^0.4.0' } }),
      'apps/admin/package.json': JSON.stringify({ dependencies: { '@gild-ui/react': '^0.4.0' } }),
    })
    expect(await add(two, { name: 'swr' })).toMatchObject({
      code: 1,
      output:
        "This is a workspace's root with more than one app on Gild UI (apps/admin, apps/web). Run add in the one to add to, for example: cd apps/admin\n",
    })
    const none = createTestApp({
      'package.json': JSON.stringify({ name: 'shop', workspaces: ['apps/*'] }),
    })
    expect((await add(none, { name: 'swr' })).output).toMatch(/^add found no Gild UI in shop /)
  })
})

describe('add asks, previews and reports', () => {
  it('exits on a dry run as the run would, and writes nothing', async () => {
    const root = await createViteApp()
    const before = listAppFiles(root)
    const zustand = await add(root, { name: 'zustand', isDryRun: true })
    expect(zustand.code).toBe(0)
    expect(zustand.output).toContain('Create:\n  src/state/counter.ts\n')
    expect(zustand.output).toContain('Dry run: nothing was changed.\n')
    expect((await add(root, { name: 'msw', isDryRun: true })).code).toBe(2)
    expect(listAppFiles(root)).toEqual(before)
  })

  it('previews with no terminal and no --yes, and asks in a terminal', async () => {
    const root = await createViteApp()
    const preview = await add(root, { name: 'jotai', isConfirmed: false })
    expect(preview.output).toContain('Preview only: there is no terminal to answer in.')
    expect(existsSync(join(root, 'src/state/counter.ts'))).toBe(false)

    const no = createTestIo(root, { isInteractive: true, answers: ['n'] })
    expect(await runAdd({ name: 'jotai', isConfirmed: false, isDryRun: false }, no.io)).toBe(0)
    expect(no.getOutput()).toContain('Nothing was changed.\n')
    const yes = createTestIo(root, { isInteractive: true, answers: ['y'] })
    expect(await runAdd({ name: 'jotai', isConfirmed: false, isDryRun: false }, yes.io)).toBe(0)
    expect(existsSync(join(root, 'src/state/counter.ts'))).toBe(true)
  })

  it('prints one JSON object with --json, for a plan, a run, nothing to do and a refusal', async () => {
    const root = await createViteApp()
    const json = async (options: Partial<AddOptions>) => {
      const test = createTestIo(root, { isInteractive: true })
      const code = await runAdd(
        { name: 'redux-toolkit', ...YES, isJson: true, ...options },
        test.io
      )
      return { code, report: JSON.parse(test.getOutput()), commands: test.commands }
    }
    const planned = await json({ isConfirmed: false })
    expect(planned.code).toBe(0)
    expect(planned.report).toEqual({
      library: 'redux-toolkit',
      status: 'planned',
      files: [
        { path: 'src/state/store.ts', action: 'create' },
        { path: 'src/theme/Providers.ts', action: 'edit' },
      ],
      skips: [],
      manual: [],
      install: expect.stringMatching(
        /^npm install @reduxjs\/toolkit@\S+ react-redux@\S+ --ignore-scripts$/
      ),
      installed: false,
    })
    const applied = await json({})
    expect(applied.report).toMatchObject({ status: 'applied', installed: true })
    expect(applied.commands[0].options.showOutput).toBe(false)
    addDependencies(root, { '@reduxjs/toolkit': '^2.0.0', 'react-redux': '^9.0.0' })
    expect(await json({})).toMatchObject({ code: 3, report: { status: 'nothing', install: null } })
    const refused = await json({ name: 'redux' })
    expect(refused).toMatchObject({
      code: 1,
      report: { library: null, status: 'refused', error: { message: 'add has no library redux.' } },
    })
    expect((await json({ name: 'zustand' })).report).toMatchObject({
      library: 'zustand',
      status: 'refused',
    })
  })

  it('shows what a second run leaves, when it has nothing to change', async () => {
    const root = await createViteApp({ '.env': 'API_URL=/api\n' })
    addDependencies(root, { msw: '^3.0.0' })
    expect((await add(root, { name: 'msw' })).code).toBe(2)
    const again = await add(root, { name: 'msw' })
    expect(again.code).toBe(3)
    expect(again.output).toContain(
      'add has nothing to change: test-app has msw already.\n\nLeft to you:\n'
    )
  })
})

describe('add takes back its changes', () => {
  it('when a write fails, and exits 1', async () => {
    const root = await createViteApp()
    const providers = read(root, 'src/theme/Providers.ts')
    let writes = 0
    // The edit fails; putting the file back, the next write, does not.
    const fileSystem = {
      ...nodeFileSystem,
      writeFile: (path: string, content: string) => {
        writes += 1
        if (writes === 1) throw new Error('the disk is full')
        nodeFileSystem.writeFile(path, content)
      },
    }
    const test = createTestIo(root)
    const code = await runAdd({ name: 'redux-toolkit', ...YES }, test.io, fileSystem)
    expect(code).toBe(1)
    expect(test.getOutput()).toContain(
      'add stopped: the disk is full. Every change it made was taken back.\n'
    )
    expect(existsSync(join(root, 'src/state/store.ts'))).toBe(false)
    expect(read(root, 'src/theme/Providers.ts')).toBe(providers)
    expect(test.commands).toEqual([])
  })

  it('says so when it cannot take every change back', async () => {
    const root = await createViteApp()
    const fileSystem = {
      ...nodeFileSystem,
      writeFile: () => {
        throw new Error('the disk is full')
      },
      removeFile: () => {
        throw new Error('the file is held')
      },
    }
    const test = createTestIo(root)
    const code = await runAdd({ name: 'redux-toolkit', ...YES, isJson: true }, test.io, fileSystem)
    expect(code).toBe(1)
    expect(JSON.parse(test.getOutput())).toMatchObject({
      status: 'applied',
      error: { message: 'the disk is full. It could not take back every change: check the files.' },
    })
  })

  it('keeps the files when the install fails, and exits 1', async () => {
    const root = await createViteApp()
    const test = createTestIo(root, { run: () => ({ status: 1, stdout: '' }) })
    expect(await runAdd({ name: 'swr', ...YES }, test.io)).toBe(1)
    expect(test.getOutput()).toMatch(
      /The install failed\. The files are written; install the packages yourself:\n {2}npm install swr@\S+ --ignore-scripts\n$/
    )
  })
})
