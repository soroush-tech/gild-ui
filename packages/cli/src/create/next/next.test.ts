// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { devDependencies } from '../../../package.json'
import { MARKER } from '#src/templates/templates'
import type { StarterFacts } from '../starters'
import { nextStarter } from './next'

const FACTS: StarterFacts = {
  name: 'myApp',
  packageName: 'my-app',
  title: 'My App',
  isTypeScript: true,
  rendering: 'isomorphic',
  libraries: [],
  scheme: 'light',
  hasSampleData: true,
  version: '0.1.0',
}
const FIXTURE = '../../../type-tests/create-next'

const createFiles = (facts: Partial<StarterFacts> = {}) =>
  new Map(nextStarter.createFiles({ ...FACTS, ...facts }).map((file) => [file.path, file.content]))

const SAMPLE_DATA_PATHS = [
  'src/data/items.ts',
  'src/app/items/StatusChip.tsx',
  'src/app/items/page.tsx',
  'src/app/items/[id]/page.tsx',
]

const PATHS = [
  'package.json',
  '.gitignore',
  'README.md',
  'next.config.ts',
  'tsconfig.json',
  'vitest.config.ts',
  'src/theme/themes.ts',
  'src/theme/Providers.ts',
  'src/theme/setup.ts',
  'src/instrumentation.ts',
  'src/instrumentation-client.ts',
  'src/app/layout.tsx',
  'src/app/page.tsx',
  'src/app/page.test.tsx',
  'src/app/Counter.tsx',
  'src/app/about/page.tsx',
  'src/app/not-found.tsx',
  'src/components/Header.tsx',
  'src/components/RouterLink.tsx',
  'src/components/SchemeSwitch.tsx',
]

describe('the Next.js starter', () => {
  it('writes an app prerendered at build time, with no library yet', () => {
    expect(nextStarter.renderings).toEqual(['isomorphic'])
    expect(nextStarter.hasLibraries).toBe(false)
  })

  // `pnpm test:types` typechecks these files as the app's own tsconfig.json sets it; this keeps
  // them what create writes. After a template change, update them with `vitest run -u`.
  it('writes the TypeScript app its fixture holds', async () => {
    const files = createFiles()
    for (const [path, content] of files) {
      await expect(content).toMatchFileSnapshot(`${FIXTURE}/${path}`)
    }
    expect([...files.keys()].sort()).toEqual([...PATHS, ...SAMPLE_DATA_PATHS].sort())
  })

  it('installs Next.js, the registry and Gild UI, at the versions this package is tested with', () => {
    const packageJson = JSON.parse(createFiles().get('package.json')!)
    expect(packageJson).toMatchObject({ name: 'my-app', private: true, type: 'module' })
    expect(packageJson.scripts).toEqual({
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
      typecheck: 'next typegen && tsc --noEmit',
      test: 'vitest run',
    })
    expect(packageJson.dependencies).toEqual({
      '@gild-ui/core': '^0.1.0',
      '@gild-ui/next': '^0.1.0',
      '@gild-ui/react': '^0.1.0',
      next: `^${devDependencies.next}`,
      react: devDependencies.react,
      'react-dom': devDependencies['react-dom'],
    })
    expect(packageJson.devDependencies['@types/node']).toBe(devDependencies['@types/node'])
    expect(packageJson.devDependencies.vitest).toBe(devDependencies.vitest)
  })

  it('configures the engine in the instrumentation and the root layout, which renders the theme script and the registry', () => {
    const files = createFiles({ scheme: 'dark' })
    expect(files.get('src/theme/setup.ts')).toContain('configure({ serverTheme: themes.dark })')
    expect(files.get('src/instrumentation.ts')).toContain('export function register(): void {')
    expect(files.get('src/instrumentation-client.ts')).toContain("\nimport './theme/setup'\n")
    const layout = files.get('src/app/layout.tsx')!
    expect(layout).toMatch(/^(?:\/\/.*\n)+import '\.\.\/theme\/setup'\nimport type \{ Metadata \}/)
    expect(layout).not.toContain('setup()')
    expect(layout).toContain(`<ThemeScript names={['light', 'dark']} defaultTheme="dark" />`)
    expect(layout).toContain('<StyleRegistry>\n          <Providers>')
    expect(layout).toContain("export const metadata: Metadata = { title: 'My App' }")
    // Providers is a client component, which a server component renders.
    expect(files.get('src/theme/Providers.ts')).toContain("\n'use client'\n")
    for (const path of ['src/app/Counter.tsx', 'src/components/SchemeSwitch.tsx']) {
      expect(files.get(path)!.startsWith("'use client'\n"), path).toBe(true)
    }
    expect(files.get('src/components/SchemeSwitch.tsx')).toContain("(scheme ?? 'dark') === 'dark'")
    expect(files.get('src/components/RouterLink.tsx')).toContain('router.push(href)')
  })

  it('prerenders a page for each sample item, and links to the list', () => {
    const files = createFiles()
    expect(files.get('src/app/items/[id]/page.tsx')).toContain(
      'export function generateStaticParams()'
    )
    expect(files.get('src/components/Header.tsx')).toContain(
      '<RouterLink href="/items" underline="hover">'
    )
    const none = createFiles({ hasSampleData: false })
    for (const path of SAMPLE_DATA_PATHS) expect(none.has(path), path).toBe(false)
    expect(none.get('src/components/Header.tsx')).not.toContain('/items')
    expect(none.get('README.md')).not.toContain('src/app/items/')
  })

  it("writes a title with a quote into the page's metadata and its test", () => {
    const files = createFiles({ title: "Ada's App" })
    expect(files.get('src/app/layout.tsx')).toContain(String.raw`{ title: 'Ada\'s App' }`)
    expect(files.get('src/app/page.tsx')).toContain(
      `<Typography variant="h2">Ada's App</Typography>`
    )
  })

  it('writes a JavaScript app with no type in it', () => {
    const files = createFiles({ isTypeScript: false })
    expect(files.has('tsconfig.json')).toBe(false)
    expect(files.has('next.config.js')).toBe(true)
    const packageJson = JSON.parse(files.get('package.json')!)
    expect(packageJson.scripts).not.toHaveProperty('typecheck')
    expect(packageJson.devDependencies).not.toHaveProperty('typescript')
    expect(packageJson.devDependencies).not.toHaveProperty('@types/node')
    for (const [path, content] of files) {
      expect(path).not.toMatch(/\.tsx?$/)
      if (/\.jsx?$/.test(path)) {
        expect(content, path).not.toMatch(
          /\b(interface|satisfies|readonly)\b|\btype [A-Z]|import type|<typeof|: string|\)!/
        )
      }
    }
  })

  it("writes init's themes, Providers and setup, which tools find by their marker", () => {
    const files = createFiles()
    for (const path of ['src/theme/themes.ts', 'src/theme/Providers.ts', 'src/theme/setup.ts']) {
      expect(files.get(path)!.startsWith(MARKER), path).toBe(true)
    }
  })
})
