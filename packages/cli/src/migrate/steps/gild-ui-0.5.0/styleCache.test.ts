import { describe, expect, it } from 'vitest'
import type { Change, MigrationApp } from '#src/migrate/step'
import { FIXTURE_PM } from '#src/migrate/testFixtures'
import { CACHE_CODE, planStyleCache, REWRITE_CODE } from './styleCache'

/** An app of `files`. */
function appOf(files: Record<string, string>): MigrationApp {
  const tree: Record<string, string> = {
    'package.json': JSON.stringify({ dependencies: { '@gild-ui/react': '^0.4.0' } }),
    ...files,
  }
  return {
    packageJson: JSON.parse(tree['package.json']),
    packageManager: FIXTURE_PM,
    readFile: (path) => tree[path],
    listFiles: () => Object.keys(tree).sort(),
  }
}

const reportsOf = (changes: Change[]) =>
  changes.flatMap((change) =>
    change.kind === 'report' ? [`${change.path}:${change.line} ${change.code}`] : []
  )

const messagesOf = (changes: Change[]) =>
  changes.flatMap((change) => (change.kind === 'report' ? [change.message] : []))

const lines = (...rows: string[]) => [...rows, ''].join('\n')

const plan = (text: string, path = 'src/server.ts') => planStyleCache(appOf({ [path]: text }))

/** The file as the step leaves it, or `undefined` when it edits nothing. */
const afterOf = (changes: Change[]) =>
  changes.flatMap((change) => (change.kind === 'edit' ? [change.after] : []))[0]

describe('the rewrite of planStyleCache', () => {
  it('makes a named import getStyleCache, and each use of it getStyleCache()', () => {
    const changes = plan(
      lines(
        "import { CacheProvider, styleCache } from '@gild-ui/react/engine'",
        'const page = <CacheProvider value={styleCache}>{children}</CacheProvider>',
        'export const read = () => ({ styleCache, cache: styleCache, size: styleCache.registered.size })',
        'class Holder { styleCache = 1; styleCache() {} }',
        'type Shape = { styleCache: number }'
      ),
      'src/page.tsx'
    )
    expect(afterOf(changes)).toBe(
      lines(
        "import { CacheProvider, getStyleCache } from '@gild-ui/react/engine'",
        'const page = <CacheProvider value={getStyleCache()}>{children}</CacheProvider>',
        'export const read = () => ({ styleCache: getStyleCache(), cache: getStyleCache(), size: getStyleCache().registered.size })',
        'class Holder { styleCache = 1; styleCache() {} }',
        'type Shape = { styleCache: number }'
      )
    )
    expect(reportsOf(changes)).toEqual([])
  })

  it('rewrites a renamed import, one named by a string, and the entry of Vue', () => {
    expect(
      afterOf(
        plan(
          lines(
            "import { extractPageStyles, styleCache as cache } from '@gild-ui/vue/engine'",
            'export const tag = (html: string) => extractPageStyles(cache, html).tag'
          )
        )
      )
    ).toBe(
      lines(
        "import { extractPageStyles, getStyleCache } from '@gild-ui/vue/engine'",
        'export const tag = (html: string) => extractPageStyles(getStyleCache(), html).tag'
      )
    )
    expect(
      afterOf(
        plan(lines("import { 'styleCache' as quoted } from '@gild-ui/react/engine'", 'quoted'))
      )
    ).toBe(lines("import { getStyleCache } from '@gild-ui/react/engine'", 'getStyleCache()'))
  })

  it('takes the import away when the file imports getStyleCache of that entry already', () => {
    const rewrite = (...rows: string[]) => afterOf(plan(lines(...rows)))
    expect(
      rewrite("import { styleCache, getStyleCache } from '@gild-ui/react/engine'", 'styleCache')
    ).toBe(lines("import { getStyleCache } from '@gild-ui/react/engine'", 'getStyleCache()'))
    expect(
      rewrite("import { getStyleCache, styleCache } from '@gild-ui/react/engine'", 'styleCache')
    ).toBe(lines("import { getStyleCache } from '@gild-ui/react/engine'", 'getStyleCache()'))
    expect(
      rewrite(
        "import { getStyleCache } from '@gild-ui/react/engine'",
        "import { styleCache } from '@gild-ui/react/engine'",
        'styleCache.key'
      )
    ).toBe(lines("import { getStyleCache } from '@gild-ui/react/engine'", 'getStyleCache().key'))
    expect(
      rewrite(
        "import { getStyleCache } from '@gild-ui/react/engine'\r",
        "import { styleCache } from '@gild-ui/react/engine'\r",
        'styleCache\r'
      )
    ).toBe(lines("import { getStyleCache } from '@gild-ui/react/engine'\r", 'getStyleCache()\r'))
    expect(
      rewrite(
        "import { getStyleCache } from '@gild-ui/react/engine'",
        "import { styleCache } from '@gild-ui/react/engine'; styleCache"
      )
    ).toBe(lines("import { getStyleCache } from '@gild-ui/react/engine'", ' getStyleCache()'))
  })

  it('leaves the names of a type, which are no use of the binding', () => {
    const changes = plan(
      lines(
        "import { styleCache } from '@gild-ui/react/engine'",
        'const read: (styleCache: number) => void = () => {}',
        'const cast = styleCache as unknown as (styleCache: number) => void',
        'const checked = styleCache satisfies object',
        'const held = <(styleCache: number) => void>(<unknown>styleCache)',
        'function f<T extends (styleCache: number) => void>(): void {}',
        'f<(styleCache: number) => void>()',
        'interface Holder { read(styleCache: number): void }',
        'type Read = (styleCache: number) => void',
        'declare function declared(styleCache: number): void'
      )
    )
    expect(afterOf(changes)).toBe(
      lines(
        "import { getStyleCache } from '@gild-ui/react/engine'",
        'const read: (styleCache: number) => void = () => {}',
        'const cast = getStyleCache() as unknown as (styleCache: number) => void',
        'const checked = getStyleCache() satisfies object',
        'const held = <(styleCache: number) => void>(<unknown>getStyleCache())',
        'function f<T extends (styleCache: number) => void>(): void {}',
        'f<(styleCache: number) => void>()',
        'interface Holder { read(styleCache: number): void }',
        'type Read = (styleCache: number) => void',
        'declare function declared(styleCache: number): void'
      )
    )
  })

  it('reports each line on the file as it leaves it, when it takes an import line away', () => {
    const changes = plan(
      lines(
        "import { getStyleCache } from '@gild-ui/react/engine'",
        "import { styleCache } from '@gild-ui/react/engine'",
        'styleCache.inserted'
      )
    )
    expect(reportsOf(changes)).toEqual([`src/server.ts:2 ${CACHE_CODE}`])
  })
})

describe('what planStyleCache does not rewrite', () => {
  it.each([
    [
      'two imports',
      [
        "import { styleCache as a } from '@gild-ui/react/engine'",
        "import { styleCache as b } from '@gild-ui/vue/engine'",
      ],
      [1, 2],
      'more than once',
    ],
    [
      'a name declared again',
      ["import { styleCache } from '@gild-ui/react/engine'", 'function f(styleCache) {}'],
      [1],
      'declared again',
    ],
    [
      'a getStyleCache of its own',
      ["import { styleCache } from '@gild-ui/react/engine'", 'const getStyleCache = () => 1'],
      [1],
      'a `getStyleCache` of its own',
    ],
    [
      'a getStyleCache of the other entry',
      [
        "import { styleCache } from '@gild-ui/react/engine'",
        "import { getStyleCache } from '@gild-ui/vue/engine'",
      ],
      [1],
      'a `getStyleCache` of its own',
    ],
    [
      'an export of the binding',
      ["import { styleCache } from '@gild-ui/react/engine'", 'export { styleCache }'],
      [1],
      'exports `styleCache`',
    ],
    [
      'a type of the binding',
      ["import { styleCache } from '@gild-ui/react/engine'", 'type Cache = typeof styleCache'],
      [1],
      'a type reads',
    ],
    [
      'a type of a member of the binding',
      [
        "import { styleCache as cache } from '@gild-ui/react/engine'",
        'type Sheet = typeof cache.registered',
      ],
      [1],
      'a type reads `typeof cache`',
    ],
  ])('reports %s, and edits nothing', (_, rows, reported, reason) => {
    const changes = plan(lines(...rows))
    expect(afterOf(changes)).toBeUndefined()
    expect(reportsOf(changes)).toEqual(
      reported.map((line) => `src/server.ts:${line} ${REWRITE_CODE}`)
    )
    expect(messagesOf(changes)[0]).toContain(reason)
    expect(messagesOf(changes)[0]).toMatch(/^\[CACHE-002\] .*https:\/\/\S+#from-gild-ui-04-to-05$/)
  })

  it('sees every shape of a declaration that takes the name again', () => {
    for (const declaration of [
      'const { styleCache } = other',
      'const { a: [styleCache] } = other',
      'const { ...styleCache } = other',
      'const [, styleCache = 1] = other',
      'const [...styleCache] = other',
      'function styleCache() {}',
      'const f = function (styleCache) {}',
      'const f = (styleCache) => 1',
      'class styleCache {}',
      'const C = class styleCache {}',
      'enum styleCache {}',
      'try {} catch (styleCache) {}',
      'class C { constructor(private styleCache: number) {} }',
      'const o = { m(styleCache) {} }',
      'class D { #m(styleCache) {} }',
    ]) {
      const changes = plan(lines("import { styleCache } from '@gild-ui/react/engine'", declaration))
      expect(reportsOf(changes), declaration).toContain(`src/server.ts:1 ${REWRITE_CODE}`)
    }
  })

  it('rewrites past what declares nothing', () => {
    const changes = plan(
      lines(
        "import { styleCache } from '@gild-ui/react/engine'",
        'export default function () {}',
        'const C = class {}',
        'try {} catch {}',
        'const { [key]: value } = other',
        'other.value = { other }',
        'other[styleCache]',
        "import def from './other'",
        "import * as all from './all'",
        'styleCache'
      )
    )
    expect(afterOf(changes)).toContain('\nother[getStyleCache()]\n')
    expect(afterOf(changes)).toContain('\ngetStyleCache()\n')
  })

  it('reports a read through a namespace import and a re-export, and leaves them', () => {
    const changes = plan(
      lines(
        "import * as engine from '@gild-ui/react/engine'",
        "export { styleCache } from '@gild-ui/vue/engine'",
        "export { styleCache as cache, configure } from '@gild-ui/react/engine'",
        "export { 'styleCache' as quotedCache } from '@gild-ui/react/engine'",
        'engine.styleCache',
        "engine['styleCache']",
        "export type { styleCache as typed } from '@gild-ui/react/engine'",
        "export { type styleCache as alsoTyped } from '@gild-ui/react/engine'",
        "export { configure } from '@gild-ui/react/engine'",
        "export * as all from '@gild-ui/react/engine'",
        "export { styleCache as own } from './cache'",
        'engine.configure'
      )
    )
    expect(afterOf(changes)).toBeUndefined()
    expect(reportsOf(changes)).toEqual(
      [2, 3, 4, 5, 6].map((line) => `src/server.ts:${line} ${REWRITE_CODE}`)
    )
    const [vue, , , member, indexed] = messagesOf(changes)
    expect(vue).toContain('re-exports `styleCache` of `@gild-ui/vue/engine`')
    expect(member).toContain('write `engine.getStyleCache()` in its place')
    expect(indexed).toContain("`engine['styleCache']` reads `styleCache` through a namespace")
  })
})

describe('the reads of a member only UmberCache has', () => {
  it('reports each, on the line of the file as the step leaves it', () => {
    const changes = plan(
      lines(
        "import { styleCache } from '@gild-ui/react/engine'",
        'styleCache.key',
        'styleCache.compat = true',
        'Object.keys(styleCache.inserted)',
        'styleCache.sheet.flush()',
        "styleCache['insert']",
        'styleCache?.registered[name]'
      )
    )
    expect(reportsOf(changes)).toEqual(
      [2, 3, 4, 5, 6, 7].map((line) => `src/server.ts:${line} ${CACHE_CODE}`)
    )
    const messages = messagesOf(changes)
    expect(messages[0]).toMatch(
      /^\[CACHE-001\] `styleCache\.key` reads a member of `UmberCache` .*https:\/\/\S+#from-gild-ui-04-to-05$/
    )
    expect(messages[5]).toContain('`styleCache.registered[...]`')
    expect(afterOf(changes)).toContain('getStyleCache().key\n')
  })

  it('follows a renamed import, a namespace and the entry of Vue', () => {
    const changes = plan(
      lines(
        "import { styleCache as cache } from '@gild-ui/vue/engine'",
        "import * as engine from '@gild-ui/react/engine'",
        'cache.inserted',
        'engine.styleCache.sheet',
        "engine['styleCache'].key"
      )
    )
    expect(reportsOf(changes)).toEqual([
      `src/server.ts:4 ${REWRITE_CODE}`,
      `src/server.ts:5 ${REWRITE_CODE}`,
      `src/server.ts:3 ${CACHE_CODE}`,
      `src/server.ts:4 ${CACHE_CODE}`,
      `src/server.ts:5 ${CACHE_CODE}`,
    ])
  })

  it("leaves what the engine's Cache has, and what is not the imported styleCache", () => {
    const changes = plan(
      lines(
        "import { createCache, styleCache } from '@gild-ui/react/engine'",
        "import type { styleCache as typed } from '@gild-ui/react/engine'",
        "import { type styleCache as alsoTyped } from '@gild-ui/vue/engine'",
        "import { styleCache as other } from './cache'",
        "import { styleServer } from '@gild-ui/react/server'",
        'styleCache.prefix',
        'styleCache.registered.get(name)',
        'styleCache[member]',
        'styleCache.registered',
        'createCache().key',
        'other.key',
        'styleServer.key',
        'typed.key',
        'alsoTyped.key'
      )
    )
    expect(reportsOf(changes)).toEqual([])
  })
})

describe('the files planStyleCache reads', () => {
  it('reads a file only when it names styleCache and an engine entry, and only source files', () => {
    expect(plan("import { styleCache } from './engine'\nstyleCache.key\n")).toEqual([])
    expect(plan("import * as engine from '@gild-ui/react/engine'\nengine.key\n")).toEqual([])
    expect(
      plan("import { styleCache } from '@gild-ui/react/engine'\nstyleCache.key\n", 'notes.md')
    ).toEqual([])
    expect(
      plan("import { configure } from '@gild-ui/react/engine'\nexport const styleCache = 1\n")
    ).toEqual([])
  })

  it('reports a source file that does not parse, and edits nothing in it', () => {
    const changes = plan("import { styleCache } from '@gild-ui/react/engine'\nstyleCache.key(\n")
    expect(reportsOf(changes)).toEqual(['src/server.ts:1 PARSE'])
    expect(messagesOf(changes)[0]).toMatch(/^\[PARSE\] .*https:\/\/\S+$/)
  })
})
