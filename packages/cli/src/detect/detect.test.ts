// @vitest-environment node
import { mkdirSync, symlinkSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createTestApp, VITE_ROOT } from '../testApp'
import {
  detectPackageManager,
  findFramework,
  findInstalledVersion,
  findPackageVersion,
  findReactVersion,
  findRootFiles,
  findPackageFolder,
  findUnsupportedFramework,
  isFrameworkApp,
  isHybridApp,
  isNextApp,
  isNuxtApp,
  isReactRouterApp,
  isVikeApp,
  getDependency,
  isWorkspaceRoot,
  listAppFiles,
  needsParcelPackageExports,
  readPackageJson,
  readText,
  satisfiesRange,
} from './detect'

// Gild UI's own folder in this workspace.
const DESIGN_SYSTEM_FOLDER = join(process.cwd(), '../react')

describe('readText and readPackageJson', () => {
  it('reads a file, and gives undefined when there is none', () => {
    const root = createTestApp({ 'a.txt': 'text' })
    expect(readText(join(root, 'a.txt'))).toBe('text')
    expect(readText(join(root, 'missing.txt'))).toBeUndefined()
    expect(readPackageJson(root)?.name).toBe('test-app')
    expect(readPackageJson(join(root, 'missing'))).toBeUndefined()
  })
})

describe('getDependency', () => {
  it('reads dependencies, then devDependencies', () => {
    expect(getDependency({ dependencies: { a: '1' }, devDependencies: { b: '2' } }, 'a')).toBe('1')
    expect(getDependency({ devDependencies: { b: '2' } }, 'b')).toBe('2')
    expect(getDependency({}, 'c')).toBeUndefined()
  })
})

describe('detectPackageManager', () => {
  it('reads the packageManager field first', () => {
    const root = createTestApp({ 'package-lock.json': '{}' })
    expect(detectPackageManager(root, { packageManager: 'pnpm@10.0.0' })).toEqual({
      name: 'pnpm',
      isYarnBerry: false,
    })
    expect(detectPackageManager(root, { packageManager: 'yarn@4.5.0' })).toEqual({
      name: 'yarn',
      isYarnBerry: true,
    })
    expect(detectPackageManager(root, { packageManager: 'yarn@1.22.0' })).toEqual({
      name: 'yarn',
      isYarnBerry: false,
    })
  })

  it.each([
    ['pnpm-lock.yaml', 'pnpm'],
    ['yarn.lock', 'yarn'],
    ['bun.lock', 'bun'],
    ['bun.lockb', 'bun'],
    ['package-lock.json', 'npm'],
    ['npm-shrinkwrap.json', 'npm'],
  ])('reads %s as %s', (lockfile, name) => {
    expect(detectPackageManager(createTestApp({ [lockfile]: '' }), {}).name).toBe(name)
  })

  it('tells Yarn 2 and later by its .yarnrc.yml', () => {
    const root = createTestApp({ 'yarn.lock': '', '.yarnrc.yml': '' })
    expect(detectPackageManager(root, {})).toEqual({ name: 'yarn', isYarnBerry: true })
  })

  it("finds a workspace's lockfile above the app, and stops at the repository's root", () => {
    const workspace = createTestApp({ 'pnpm-lock.yaml': '', 'apps/web/package.json': '{}' })
    const app = join(workspace, 'apps/web')
    expect(detectPackageManager(app, {}).name).toBe('pnpm')
    // The app's own .git folder ends the search: npm, by default.
    expect(detectPackageManager(createTestApp(), {}).name).toBe('npm')
  })

  it('stops at the top of the file system', () => {
    expect(detectPackageManager('/', {}, () => false)).toEqual({ name: 'npm', isYarnBerry: false })
  })
})

describe('findReactVersion', () => {
  it('reads the installed React first', () => {
    const root = createTestApp({
      'node_modules/react/package.json': JSON.stringify({ name: 'react', version: '18.3.1' }),
      'node_modules/react/index.js': '',
    })
    expect(findReactVersion(root, { dependencies: { react: '^19.0.0' } })).toBe('18.3.1')
  })

  it('falls back to the lowest version the declared range allows', () => {
    const root = createTestApp()
    expect(findReactVersion(root, { dependencies: { react: '^19.2.1' } })).toBe('19.2.1')
    expect(findReactVersion(root, { dependencies: { react: '~18.2' } })).toBe('18.2.0')
    expect(findReactVersion(root, { devDependencies: { react: '17' } })).toBe('17.0.0')
    expect(findReactVersion(root, { dependencies: { react: 'latest' } })).toBeUndefined()
    expect(findReactVersion(root, {})).toBeUndefined()
  })
})

describe('findPackageVersion', () => {
  it("reads any package's installed version, else the lowest of its range", () => {
    const root = createTestApp({
      'node_modules/next/package.json': JSON.stringify({ name: 'next', version: '16.5.3' }),
    })
    expect(findPackageVersion(root, { dependencies: { next: '^16.0.0' } }, 'next')).toBe('16.5.3')
    expect(findPackageVersion(createTestApp(), { dependencies: { next: '^15.3' } }, 'next')).toBe(
      '15.3.0'
    )
  })
})

describe('findInstalledVersion', () => {
  it("reads a package's installed version, above the app too, and gives undefined when none", () => {
    const root = createTestApp({
      'node_modules/@test/a/package.json': JSON.stringify({ name: '@test/a', version: '1.4.0' }),
    })
    expect(findInstalledVersion(root, '@test/a')).toBe('1.4.0')
    expect(findInstalledVersion(join(root, 'apps/web'), '@test/a')).toBe('1.4.0')
    expect(findInstalledVersion(root, '@test/missing')).toBeUndefined()
  })
})

describe('satisfiesRange', () => {
  const range = '^18.0.0 || ^19.0.0'

  it('accepts a version on each side of the floor as it should', () => {
    expect(satisfiesRange('18.0.0', range)).toBe(true)
    expect(satisfiesRange('18.3.1', range)).toBe(true)
    expect(satisfiesRange('19.3.1', range)).toBe(true)
    expect(satisfiesRange('17.0.2', range)).toBe(false)
    expect(satisfiesRange('20.0.0', range)).toBe(false)
  })

  it('compares the minor and patch above the floor of a part', () => {
    expect(satisfiesRange('18.2.0', '^18.2.1')).toBe(false)
    expect(satisfiesRange('18.2.1', '^18.2.1')).toBe(true)
    expect(satisfiesRange('18.1.9', '^18.2.0')).toBe(false)
    expect(satisfiesRange('18.3.0', '^18.2.5')).toBe(true)
  })

  it("reads Gild UI's peer range, and throws on a shape it does not read", () => {
    const { peerDependencies } = readPackageJson(DESIGN_SYSTEM_FOLDER)!
    expect(satisfiesRange('19.2.8', peerDependencies!.react)).toBe(true)
    expect(() => satisfiesRange('19.0.0', '>=18')).toThrow('init cannot read the range >=18')
  })
})

describe('findRootFiles', () => {
  it('finds the file that renders the app, wherever it is', () => {
    const root = createTestApp({
      'src/main.tsx': VITE_ROOT,
      'src/App.tsx': 'export default function App() { return null }',
      'src/index.css': 'root.render(',
    })
    expect(findRootFiles(root)).toEqual(['src/main.tsx'])
  })

  it('reads no tests, stories, output, dependencies or hidden folders', () => {
    const root = createTestApp({
      'src/main.test.tsx': VITE_ROOT,
      'src/main.stories.tsx': VITE_ROOT,
      'src/main.spec.jsx': VITE_ROOT,
      'dist/main.js': VITE_ROOT,
      'build/main.js': VITE_ROOT,
      'node_modules/x/index.js': VITE_ROOT,
      '.cache/main.js': VITE_ROOT,
      'a/b/c/d/e/f/main.js': VITE_ROOT,
    })
    expect(findRootFiles(root)).toEqual([])
  })

  it('finds every root, so several can be reported', () => {
    const root = createTestApp({ 'index.jsx': VITE_ROOT, 'src/admin.mjs': VITE_ROOT })
    expect(findRootFiles(root).sort()).toEqual(['index.jsx', 'src/admin.mjs'])
  })

  it('does not follow a symbolic link', () => {
    const root = createTestApp()
    const elsewhere = createTestApp({ 'main.tsx': VITE_ROOT })
    mkdirSync(join(root, 'src'))
    symlinkSync(elsewhere, join(root, 'src/linked'), 'junction')
    expect(findRootFiles(root)).toEqual([])
  })
})

describe('listAppFiles', () => {
  it('lists every file, sorted, and none in a hidden (but .storybook), output, dependency or ignored folder', () => {
    const root = createTestApp({
      'src/b.ts': '',
      'src/a/c.json': '',
      'readme.md': '',
      'dist/x.js': '',
      'node_modules/x/index.js': '',
      '.cache/y.js': '',
      '.env': '',
      '.storybook/preview.tsx': '',
      'a/b/c/d/e/f/deep.ts': '',
      'storybook-static/assets/bundle.js': '',
      '.gitignore': 'generated/\n',
      'src/generated/types.ts': '',
    })
    expect(listAppFiles(root)).toEqual([
      '.storybook/preview.tsx',
      'package.json',
      'readme.md',
      'src/a/c.json',
      'src/b.ts',
    ])
  })

  it('does not follow a symbolic link', () => {
    const root = createTestApp()
    const elsewhere = createTestApp({ 'main.tsx': VITE_ROOT })
    mkdirSync(join(root, 'src'))
    symlinkSync(elsewhere, join(root, 'src/linked'), 'junction')
    expect(listAppFiles(root)).toEqual(['package.json'])
  })
})

describe('findUnsupportedFramework', () => {
  it('names a framework init does not set up yet', () => {
    expect(findUnsupportedFramework({ dependencies: { gatsby: '5.14.0' } })).toBe('Gatsby')
    expect(findUnsupportedFramework({ dependencies: { vike: '0.4.270' } })).toBeUndefined()
    expect(
      findUnsupportedFramework({ devDependencies: { '@react-router/dev': '7.0.0' } })
    ).toBeUndefined()
    expect(
      findUnsupportedFramework({ dependencies: { react: '19.0.0', vite: '7.0.0' } })
    ).toBeUndefined()
  })
})

describe('isNextApp', () => {
  it('takes an app with next, which init sets up, and names no framework init refuses', () => {
    expect(isNextApp({ dependencies: { next: '16.5.3' } })).toBe(true)
    expect(findUnsupportedFramework({ dependencies: { next: '16.5.3' } })).toBeUndefined()
    expect(findFramework({ dependencies: { next: '16.5.3' } })).toEqual(['next', 'Next.js'])
    expect(isNextApp({ dependencies: { vike: '0.4.270' } })).toBe(false)
    expect(isNextApp({})).toBe(false)
  })
})

describe('isNuxtApp', () => {
  it("takes an app with nuxt, whose entries are Nuxt's, not a framework of React init sets up", () => {
    const nuxt = { dependencies: { nuxt: '^4.7.1', vue: '^3.5.0' } }
    expect(isNuxtApp(nuxt)).toBe(true)
    expect(findFramework(nuxt)).toEqual(['nuxt', 'Nuxt'])
    expect(findUnsupportedFramework(nuxt)).toBe('Nuxt')
    expect(isNuxtApp({ dependencies: { vue: '^3.5.0' } })).toBe(false)
  })
})

describe('isVikeApp, isReactRouterApp and isFrameworkApp', () => {
  it('take an app of Vike and of React Router in framework mode, which init sets up in their entries', () => {
    const vike = { dependencies: { vike: '0.5.1', 'vike-react': '0.6.35' } }
    const reactRouter = { devDependencies: { '@react-router/dev': '8.5.5' } }
    expect(isVikeApp(vike)).toBe(true)
    expect(isVikeApp(reactRouter)).toBe(false)
    expect(isReactRouterApp(reactRouter)).toBe(true)
    // React Router as a library alone is a client-rendered app.
    expect(isReactRouterApp({ dependencies: { 'react-router': '8.5.5' } })).toBe(false)
    expect(isFrameworkApp(vike)).toBe(true)
    expect(isFrameworkApp(reactRouter)).toBe(true)
    expect(isFrameworkApp({ dependencies: { next: '16.5.3' } })).toBe(true)
    expect(isFrameworkApp({ dependencies: { react: '19.3.1' } })).toBe(false)
  })
})

describe('isHybridApp', () => {
  it('takes an app of React Native or Expo that has react-dom, and no other', () => {
    const web = { react: '19.2.8', 'react-dom': '19.2.8' }
    expect(
      isHybridApp({ dependencies: { ...web, expo: '55.0.0', 'react-native': '0.83.0' } })
    ).toBe(true)
    expect(isHybridApp({ dependencies: { ...web, 'react-native': '0.83.0' } })).toBe(true)
    // A phone alone, a web app alone, and a framework of the web that renders React Native's views.
    expect(isHybridApp({ dependencies: { react: '19.2.8', 'react-native': '0.83.0' } })).toBe(false)
    expect(isHybridApp({ dependencies: web })).toBe(false)
    expect(
      isHybridApp({ dependencies: { ...web, next: '16.0.0', 'react-native': '0.83.0' } })
    ).toBe(false)
  })
})

describe('needsParcelPackageExports', () => {
  it('asks a Parcel app to read package exports, until it does', () => {
    expect(needsParcelPackageExports({ devDependencies: { parcel: '^2.15.0' } })).toBe(true)
    expect(
      needsParcelPackageExports({
        devDependencies: { parcel: '^2.15.0' },
        '@parcel/resolver-default': { packageExports: true },
      })
    ).toBe(false)
    expect(needsParcelPackageExports({ devDependencies: { vite: '^8.0.0' } })).toBe(false)
  })
})

describe('isWorkspaceRoot', () => {
  it("tells a workspace's root by pnpm-workspace.yaml or a workspaces field", () => {
    expect(isWorkspaceRoot(createTestApp({ 'pnpm-workspace.yaml': '' }), {})).toBe(true)
    expect(isWorkspaceRoot(createTestApp(), { workspaces: ['apps/*'] })).toBe(true)
    expect(isWorkspaceRoot(createTestApp(), { workspaces: { packages: ['apps/*'] } })).toBe(true)
    expect(isWorkspaceRoot(createTestApp(), {})).toBe(false)
  })
})

describe('findPackageFolder', () => {
  it('finds the nearest package above a file, and the root when there is none in between', () => {
    const root = createTestApp({ 'apps/web/package.json': '{}', 'apps/web/src/main.tsx': '' })
    expect(findPackageFolder(root, 'apps/web/src/main.tsx')).toBe('apps/web')
    expect(findPackageFolder(root, 'src/main.tsx')).toBe('')
    expect(findPackageFolder(root, 'main.tsx')).toBe('')
  })
})
