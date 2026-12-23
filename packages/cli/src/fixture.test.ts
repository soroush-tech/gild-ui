// @vitest-environment node
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync } from 'node:fs'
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
