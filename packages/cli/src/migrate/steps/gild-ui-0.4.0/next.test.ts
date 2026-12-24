import { describe, expect, it } from 'vitest'
import type { Change, MigrationApp } from '#src/migrate/step'
import { FIXTURE_PM } from '#src/migrate/testFixtures'
import { NEXT_CODE, NEXT_PACKAGE, OLD_ENTRY, planNext } from './next'

const DEFAULT_MANIFEST = { dependencies: { '@gild-ui/react': '^0.3.0' } }

/** An app of `files`, with `manifest` as its package.json. */
function appOf(files: Record<string, string>, manifest: object = DEFAULT_MANIFEST): MigrationApp {
  const tree: Record<string, string> = { 'package.json': JSON.stringify(manifest), ...files }
  return {
    packageJson: JSON.parse(tree['package.json']),
    packageManager: FIXTURE_PM,
    readFile: (path) => tree[path],
    listFiles: () => Object.keys(tree).sort(),
  }
}

const editOf = (changes: Change[], path: string) =>
  changes.find((change) => change.kind === 'edit' && change.path === path) as
    | { after: string }
    | undefined

const reportsOf = (changes: Change[]) =>
  changes.flatMap((change) =>
    change.kind === 'report' ? [{ path: change.path, line: change.line, code: change.code }] : []
  )

const added = (range: string, section = 'dependencies'): Change => ({
  kind: 'dependency',
  action: 'add',
  name: NEXT_PACKAGE,
  range,
  section: section as 'dependencies',
})

describe('planNext', () => {
  it('rewrites every place a module is named, keeping the quote, and adds the package', () => {
    const before = [
      `import { StyleRegistry } from '${OLD_ENTRY}'`,
      `import type { StyleRegistry as R } from "${OLD_ENTRY}"`,
      `export * from '${OLD_ENTRY}'`,
      `export { StyleRegistry as Registry } from '${OLD_ENTRY}'`,
      `const lazy = () => import('${OLD_ENTRY}')`,
      `const cjs = require(\`${OLD_ENTRY}\`)`,
      `const where = require.resolve('${OLD_ENTRY}')`,
      `jest.mock('${OLD_ENTRY}')`,
      `vi.doMock('${OLD_ENTRY}', () => ({}))`,
      `type T = typeof import('${OLD_ENTRY}')`,
      `import x = require('${OLD_ENTRY}')`,
      `declare module '${OLD_ENTRY}' {}`,
      '',
    ].join('\n')
    const changes = planNext(appOf({ 'src/registry.ts': before }))
    expect(editOf(changes, 'src/registry.ts')!.after).toBe(
      before.replaceAll(OLD_ENTRY, NEXT_PACKAGE)
    )
    expect(changes).toContainEqual(added('^0.4.0'))
    expect(reportsOf(changes)).toEqual([])
  })

  it('reports the old path anywhere else in code, and adds nothing for it alone', () => {
    const before = [
      `const list = ['${OLD_ENTRY}']`,
      `const sub = '${OLD_ENTRY}/server'`,
      `const made = \`\${base}${OLD_ENTRY}\``,
      `vi['mock']('${OLD_ENTRY}')`,
      `load('${OLD_ENTRY}')`,
      `loader()('${OLD_ENTRY}')`,
      `vi.mock(other, '${OLD_ENTRY}')`,
      `class A { #mock = (m: string) => m; run() { this.#mock('${OLD_ENTRY}') } }`,
      `// a comment that names ${OLD_ENTRY} is left alone`,
      '',
    ].join('\n')
    const changes = planNext(appOf({ 'next.config.ts': before }))
    expect(reportsOf(changes)).toEqual(
      [1, 2, 3, 4, 5, 6, 7, 8].map((line) => ({ path: 'next.config.ts', line, code: NEXT_CODE }))
    )
    expect(changes.filter(({ kind }) => kind !== 'report')).toEqual([])
    const [first] = changes as { message: string }[]
    expect(first.message).toMatch(
      /^\[NEXT-001\] `'@gild-ui\/react\/next'` names `@gild-ui\/react\/next` where migrate does not rewrite it: .* The guide: https:\/\/github\.com\/.*#from-gild-ui-03-to-04$/
    )
  })

  it('reports a source file that names the entry and does not parse', () => {
    const changes = planNext(appOf({ 'app/broken.tsx': `import { from '${OLD_ENTRY}'` }))
    expect(reportsOf(changes)).toEqual([{ path: 'app/broken.tsx', line: 1, code: 'PARSE' }])
    expect(changes).toHaveLength(1)
  })

  it('reads only source files that name the entry', () => {
    const app = appOf({
      'README.md': `import { StyleRegistry } from '${OLD_ENTRY}'`,
      'src/App.tsx': "import { Button } from '@gild-ui/react/Button'",
    })
    expect(planNext(app)).toEqual([])
  })

  it('adds the package in the section and the range style of @gild-ui/react', () => {
    const source = { 'app/layout.tsx': `import { StyleRegistry } from '${OLD_ENTRY}'` }
    expect(planNext(appOf(source, { dependencies: { '@gild-ui/react': '0.3.0' } }))).toContainEqual(
      added('0.4.0')
    )
    expect(
      planNext(appOf(source, { devDependencies: { '@gild-ui/react': '~0.3.1' } }))
    ).toContainEqual(added('~0.4.0', 'devDependencies'))
  })

  it('adds nothing to an app that lists the package already', () => {
    const source = { 'app/layout.tsx': `import { StyleRegistry } from '${OLD_ENTRY}'` }
    for (const section of ['dependencies', 'devDependencies']) {
      const manifest = { ...DEFAULT_MANIFEST, [section]: { [NEXT_PACKAGE]: '^0.4.0' } }
      const changes = planNext(appOf(source, manifest))
      expect(changes.map(({ kind }) => kind)).toEqual(['edit'])
    }
  })
})
