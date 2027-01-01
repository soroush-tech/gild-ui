// @vitest-environment node
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { listAppFiles } from './detect/detect'
import { runInit } from './init'
import { planInit } from './plan/planInit'
import { createTestIo } from './testApp'

// The root of the strict fixture app in type-tests/init, before init edits it: classic JSX, and
// imports that carry `.tsx`.
const ROOT_BEFORE = `import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
`

const FIXTURE = '../type-tests/init/src'

describe('the strict fixture app', () => {
  // `pnpm test:types` typechecks these files under the app's strictest settings; this keeps them
  // what init writes. After a template change, update them with `vitest run -u`.
  it("holds init's own output", async () => {
    const plan = planInit({
      isTypeScript: true,
      hasSrcFolder: true,
      root: { path: 'src/main.tsx', source: ROOT_BEFORE },
      rootCandidates: ['src/main.tsx'],
      hasDesignSystem: true,
      needsParcelPackageExports: false,
      packageManager: { name: 'npm', isYarnBerry: false },
      version: '0.1.0',
      scheme: 'light',
      readFile: () => undefined,
    })
    expect(plan.creates.map((file) => file.path)).toEqual([
      'src/theme/themes.ts',
      'src/theme/Providers.ts',
      'src/theme/setup.ts',
    ])
    await expect(plan.creates[0].content).toMatchFileSnapshot(`${FIXTURE}/theme/themes.ts`)
    await expect(plan.creates[1].content).toMatchFileSnapshot(`${FIXTURE}/theme/Providers.ts`)
    await expect(plan.creates[2].content).toMatchFileSnapshot(`${FIXTURE}/theme/setup.ts`)
    await expect(plan.edits[0].after).toMatchFileSnapshot(`${FIXTURE}/main.tsx`)
  })
})

describe('the fixture app of the web and React Native', () => {
  // `pnpm test:types` typechecks these files against the hybrid package; this keeps them what init
  // writes in an app of React Native that runs on the web too. Update them with `vitest run -u`.
  it("holds init's own output", async () => {
    const plan = planInit({
      isTypeScript: true,
      hasSrcFolder: true,
      root: undefined,
      rootCandidates: [],
      hasDesignSystem: true,
      needsParcelPackageExports: false,
      packageManager: { name: 'npm', isYarnBerry: false },
      version: '0.2.0',
      scheme: 'light',
      readFile: () => undefined,
      hybrid: { hasSvg: true },
    })
    expect(plan.creates.map((file) => file.path)).toEqual([
      'src/theme/themes.ts',
      'src/theme/Providers.ts',
      'src/theme/setup.ts',
    ])
    const fixture = '../type-tests/init-hybrid/src'
    await expect(plan.creates[0].content).toMatchFileSnapshot(`${fixture}/theme/themes.ts`)
    await expect(plan.creates[1].content).toMatchFileSnapshot(`${fixture}/theme/Providers.ts`)
    await expect(plan.creates[2].content).toMatchFileSnapshot(`${fixture}/theme/setup.ts`)
  })
})

describe('the fixture app of Next.js', () => {
  // init runs on a copy of fixtures/next-app, the app create-next-app writes; `pnpm test:types`
  // typechecks what it leaves, type-tests/init-next, against the built packages, and the smoke test
  // builds it. Update it with `vitest run -u`.
  it("holds init's own output, every file of the app", async () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'init-next-')))
    cpSync(join(import.meta.dirname, '../fixtures/next-app'), root, { recursive: true })
    mkdirSync(join(root, '.git'))
    const { io } = createTestIo(root)
    const designSystem = { peerDependencies: { react: '^19.2.8' } }
    const options = { isConfirmed: true, isDryRun: false, scheme: undefined }
    expect(await runInit(options, io, designSystem)).toBe(0)
    const files = listAppFiles(root)
    expect(files).toEqual([
      'app/globals.css',
      'app/layout.tsx',
      'app/page.tsx',
      'instrumentation-client.ts',
      'instrumentation.ts',
      'next.config.ts',
      'package.json',
      'theme/Providers.ts',
      'theme/setup.ts',
      'theme/themes.ts',
      'tsconfig.json',
    ])
    for (const path of files) {
      await expect(readFileSync(join(root, path), 'utf8')).toMatchFileSnapshot(
        `../type-tests/init-next/${path}`
      )
    }
  })
})

/** A copy of `fixtures/<name>` in a temp folder, as a repository of its own. */
function copyFixture(name: string): string {
  const root = realpathSync(mkdtempSync(join(tmpdir(), `init-${name}-`)))
  cpSync(join(import.meta.dirname, `../fixtures/${name}`), root, { recursive: true })
  mkdirSync(join(root, '.git'))
  return root
}

const OPTIONS = { isConfirmed: true, isDryRun: false, scheme: undefined }
const DESIGN_SYSTEM = { peerDependencies: { react: '^19.2.8' } }

/** Lists Gild UI in the app's package.json, as the install does, so a second run finds it set up. */
function addDesignSystem(root: string): void {
  const path = join(root, 'package.json')
  const packageJson = JSON.parse(readFileSync(path, 'utf8'))
  packageJson.dependencies['@gild-ui/react'] = '^0.4.0'
  writeFileSync(path, JSON.stringify(packageJson))
}

describe('the fixture app of vike-react', () => {
  // init runs on a copy of fixtures/vike-react-app, the app `npm create vike -- --react` writes
  // (less its pages that fetch data); the smoke test (--init --framework vike) builds it and checks
  // its server HTML.
  it('writes the theme, +onCreateGlobalContext, +Wrapper and +headHtmlEnd, and a second run changes nothing', async () => {
    const root = copyFixture('vike-react-app')
    const before = listAppFiles(root)
    const { io, getOutput } = createTestIo(root)
    expect(await runInit(OPTIONS, io, DESIGN_SYSTEM)).toBe(0)
    const added = listAppFiles(root).filter((path) => !before.includes(path))
    expect(added).toEqual([
      'pages/+Wrapper.tsx',
      'pages/+headHtmlEnd.tsx',
      'pages/+onCreateGlobalContext.ts',
      'theme/Providers.ts',
      'theme/setup.ts',
      'theme/themes.ts',
    ])
    const read = (path: string) => readFileSync(join(root, path), 'utf8')
    expect(read('pages/+onCreateGlobalContext.ts')).toContain(
      "import { setup } from '../theme/setup'"
    )
    expect(read('pages/+Wrapper.tsx')).toContain("import { Providers } from '../theme/Providers'")
    expect(read('pages/+headHtmlEnd.tsx')).toContain('pageContext.pageHtmlString')
    // The app's own files are left as they are.
    for (const path of before) {
      const fixture = join(import.meta.dirname, '../fixtures/vike-react-app', path)
      expect(read(path)).toBe(readFileSync(fixture, 'utf8'))
    }
    expect(getOutput()).not.toContain('Still left to you')

    addDesignSystem(root)
    const again = createTestIo(root)
    expect(await runInit(OPTIONS, again.io, DESIGN_SYSTEM)).toBe(0)
    expect(again.getOutput()).toBe('Gild UI is already set up here: init has nothing to change.\n')
  })
})

describe('the fixture app of vike-vue', () => {
  // init runs on a copy of fixtures/vike-vue-app, the app `npm create vike -- --vue` writes (less its
  // pages that fetch data and its page transitions); the smoke test (--init --framework vike-vue)
  // builds it and checks its server HTML.
  it("writes the Vue theme files and vike-vue's hooks, wraps +Layout.vue, and a second run changes nothing", async () => {
    const root = copyFixture('vike-vue-app')
    const before = listAppFiles(root)
    const { io, getOutput, commands } = createTestIo(root)
    expect(await runInit(OPTIONS, io, DESIGN_SYSTEM)).toBe(0)
    const added = listAppFiles(root).filter((path) => !before.includes(path))
    expect(added).toEqual([
      'pages/+headHtmlEnd.ts',
      'pages/+onCreateApp.ts',
      'pages/+onCreateGlobalContext.ts',
      'theme/Providers.vue',
      'theme/plugins.ts',
      'theme/setup.ts',
      'theme/themes.ts',
    ])
    const read = (path: string) => readFileSync(join(root, path), 'utf8')
    expect(read('theme/setup.ts')).toContain("import { configure } from '@gild-ui/vue/engine'")
    expect(read('pages/+onCreateApp.ts')).toContain(
      "import { installPlugins } from '../theme/plugins'"
    )
    expect(read('pages/+headHtmlEnd.ts')).toContain('extractPageStyles(getStyleCache(), html')
    const layout = read('pages/+Layout.vue')
    expect(layout).toContain('<template>\n  <Providers>\n    <div class="layout">')
    expect(layout).toContain('    </div>\n  </Providers>\n</template>')
    expect(layout).toContain('import Providers from "../theme/Providers.vue";\n</script>')
    // The app's other files are left as they are.
    for (const path of before.filter((file) => file !== 'pages/+Layout.vue')) {
      const fixture = join(import.meta.dirname, '../fixtures/vike-vue-app', path)
      expect(read(path)).toBe(readFileSync(fixture, 'utf8'))
    }
    expect(getOutput()).not.toContain('Still left to you')
    expect(commands.at(-1)!.args.slice(0, 3)).toEqual([
      'install',
      '@gild-ui/vue@^0.5.0',
      '@gild-ui/core@^0.5.0',
    ])

    const path = join(root, 'package.json')
    const packageJson = JSON.parse(readFileSync(path, 'utf8'))
    packageJson.dependencies['@gild-ui/vue'] = '^0.5.0'
    writeFileSync(path, JSON.stringify(packageJson))
    const again = createTestIo(root)
    expect(await runInit(OPTIONS, again.io, DESIGN_SYSTEM)).toBe(0)
    expect(again.getOutput()).toBe('Gild UI is already set up here: init has nothing to change.\n')
  })
})

describe('the fixture app of create-vue', () => {
  // init runs on a copy of fixtures/vue-app, the app create-vue writes with TypeScript and Vue Router
  // (less its welcome components and the devtools plugin); the smoke test (--init --framework
  // vue-router) builds it and checks it serves its shell.
  it('writes the Vue theme files, edits the entry and the root component, and a second run changes nothing', async () => {
    const root = copyFixture('vue-app')
    const { io, getOutput } = createTestIo(root)
    expect(await runInit(OPTIONS, io, DESIGN_SYSTEM)).toBe(0)
    const read = (path: string) => readFileSync(join(root, path), 'utf8')
    expect(read('src/main.ts')).toBe(`import './theme/setup'
import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { installPlugins } from './theme/plugins'

const app = createApp(App)
installPlugins(app)

app.use(router)

app.mount('#app')
`)
    const app = read('src/App.vue')
    expect(app).toContain(
      "import { RouterLink, RouterView } from 'vue-router'\nimport Providers from './theme/Providers.vue'"
    )
    expect(app).toContain('<template>\n  <Providers>\n    <header>')
    expect(app).toContain('    <RouterView />\n  </Providers>\n</template>')
    expect(listAppFiles(root).filter((path) => path.startsWith('src/theme/'))).toEqual([
      'src/theme/Providers.vue',
      'src/theme/plugins.ts',
      'src/theme/setup.ts',
      'src/theme/themes.ts',
    ])
    expect(getOutput()).not.toContain('Still left to you')

    const path = join(root, 'package.json')
    const packageJson = JSON.parse(readFileSync(path, 'utf8'))
    packageJson.dependencies['@gild-ui/vue'] = '^0.5.0'
    writeFileSync(path, JSON.stringify(packageJson))
    const again = createTestIo(root)
    expect(await runInit(OPTIONS, again.io, DESIGN_SYSTEM)).toBe(0)
    expect(again.getOutput()).toBe('Gild UI is already set up here: init has nothing to change.\n')
  })
})

describe('the fixture app of Astro with Vue', () => {
  // init runs on a copy of fixtures/astro-vue-app, the minimal template of create-astro with
  // `astro add vue` (less its pictures and editor settings); the smoke test (--init --framework
  // astro-vue) adds a part of Gild UI, builds it and checks its server HTML.
  it('writes the Vue theme files, the entry and the middleware, edits the config, and a second run changes nothing', async () => {
    const root = copyFixture('astro-vue-app')
    const { io, getOutput } = createTestIo(root)
    expect(await runInit(OPTIONS, io, DESIGN_SYSTEM)).toBe(0)
    const read = (path: string) => readFileSync(join(root, path), 'utf8')
    const config = read('astro.config.mjs')
    expect(config).toContain("integrations: [setupEngine(), vue({ appEntrypoint: '/src/vueApp' })]")
    expect(config).toContain('const run = "import { setup } from \'/src/theme/setup.ts\'; setup()"')
    expect(read('src/vueApp.ts')).toContain("import { installPlugins } from './theme/plugins'")
    expect(read('src/middleware.ts')).toContain('extractPageStyles(getStyleCache(), html)')
    expect(getOutput()).toContain('Each Vue part of a page is an app of its own')

    const path = join(root, 'package.json')
    const packageJson = JSON.parse(readFileSync(path, 'utf8'))
    packageJson.dependencies['@gild-ui/vue'] = '^0.5.0'
    writeFileSync(path, JSON.stringify(packageJson))
    const again = createTestIo(root)
    expect(await runInit(OPTIONS, again.io, DESIGN_SYSTEM)).toBe(0)
    expect(again.getOutput()).toBe('Gild UI is already set up here: init has nothing to change.\n')
  })
})

describe('the fixture app of Nuxt', () => {
  // init runs on a copy of fixtures/nuxt-app, the minimal template of `npm create nuxt` (less its
  // picture); the smoke test (--init --framework nuxt) builds it and checks its server HTML.
  it('writes the Vue theme files and the Nuxt plugin, edits the config and app.vue, and a second run changes nothing', async () => {
    const root = copyFixture('nuxt-app')
    const { io, getOutput } = createTestIo(root)
    expect(await runInit(OPTIONS, io, DESIGN_SYSTEM)).toBe(0)
    const read = (path: string) => readFileSync(join(root, path), 'utf8')
    expect(read('nuxt.config.ts')).toBe(`// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@gild-ui/nuxt'],
  gild: {
    setup: '~/theme/setup.ts',
    themeScript: { names: ['light', 'dark'], defaultTheme: 'light' },
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true }
})
`)
    expect(read('app/app.vue')).toBe(`<script setup lang="ts">
import Providers from './theme/Providers.vue'
</script>

<template>
  <Providers>
    <div>
      <NuxtRouteAnnouncer />
      <NuxtWelcome />
    </div>
  </Providers>
</template>
`)
    expect(read('app/theme/setup.ts')).toContain(
      'configure({ serverTheme: themes.light, plugins: [themeCookie()] })'
    )
    expect(read('app/plugins/gild.ts')).toContain(
      "import { installPlugins } from '../theme/plugins'"
    )
    expect(listAppFiles(root).filter((path) => path.startsWith('app/'))).toEqual([
      'app/app.vue',
      'app/plugins/gild.ts',
      'app/theme/Providers.vue',
      'app/theme/plugins.ts',
      'app/theme/setup.ts',
      'app/theme/themes.ts',
    ])
    expect(getOutput()).not.toContain('Still left to you')

    const path = join(root, 'package.json')
    const packageJson = JSON.parse(readFileSync(path, 'utf8'))
    packageJson.dependencies['@gild-ui/vue'] = '^0.5.0'
    packageJson.dependencies['@gild-ui/nuxt'] = '^0.5.0'
    writeFileSync(path, JSON.stringify(packageJson))
    const again = createTestIo(root)
    expect(await runInit(OPTIONS, again.io, DESIGN_SYSTEM)).toBe(0)
    expect(again.getOutput()).toBe('Gild UI is already set up here: init has nothing to change.\n')
  })
})

describe('the fixture app of Vike with its own renderer', () => {
  it('writes the theme and +onCreateGlobalContext, and prints the lines of the render hooks it leaves', async () => {
    const root = copyFixture('vike-app')
    const hook = join(root, 'renderer/+onRenderHtml.tsx')
    const hookBefore = readFileSync(hook, 'utf8')
    const { io, getOutput } = createTestIo(root)
    expect(await runInit(OPTIONS, io, DESIGN_SYSTEM)).toBe(0)
    expect(listAppFiles(root)).toContain('renderer/+onCreateGlobalContext.ts')
    expect(listAppFiles(root)).toContain('theme/Providers.ts')
    expect(readFileSync(hook, 'utf8')).toBe(hookBefore)
    expect(getOutput()).toContain(
      "Still left to you:\n  - renderer/+onRenderClient.tsx, renderer/+onRenderHtml.tsx render the page with the app's own code, so init leaves them as they are."
    )
    expect(getOutput()).toContain("import { Providers } from '../theme/Providers'")
  })
})

describe('the fixture app of React Router', () => {
  // init runs on a copy of fixtures/react-router-app, create-react-router's default template (less
  // Tailwind and its pictures); the smoke test (--init --framework react-router) builds it and checks
  // its server HTML.
  it('writes the theme, edits the root route, and a second run changes nothing', async () => {
    const root = copyFixture('react-router-app')
    const { io } = createTestIo(root)
    expect(await runInit(OPTIONS, io, DESIGN_SYSTEM)).toBe(0)
    expect(listAppFiles(root)).toEqual([
      'app/app.css',
      'app/root.tsx',
      'app/routes.ts',
      'app/routes/home.tsx',
      'app/theme/Providers.ts',
      'app/theme/setup.ts',
      'app/theme/themes.ts',
      'package.json',
      'react-router.config.ts',
      'tsconfig.json',
      'vite.config.ts',
    ])
    const rootRoute = readFileSync(join(root, 'app/root.tsx'), 'utf8')
    expect(rootRoute.startsWith('import "./theme/setup";\nimport {\n')).toBe(true)
    expect(rootRoute).not.toContain('setup()')
    expect(rootRoute).toContain('<html lang="en" suppressHydrationWarning>')
    expect(rootRoute).toContain('<ThemeScript names={["light", "dark"]} defaultTheme="light" />')
    expect(rootRoute).toContain(
      '        <Providers>\n          {children}\n          <ScrollRestoration />\n          <Scripts />\n        </Providers>'
    )
    expect(rootRoute).not.toContain('StyleRegistry')

    addDesignSystem(root)
    const again = createTestIo(root)
    expect(await runInit(OPTIONS, again.io, DESIGN_SYSTEM)).toBe(0)
    expect(again.getOutput()).toBe('Gild UI is already set up here: init has nothing to change.\n')
  })
})
