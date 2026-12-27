import { describe, expect, it } from 'vitest'
import type { Change, MigrationApp } from '#src/migrate/step'
import { FIXTURE_PM } from '#src/migrate/testFixtures'
import { CACHE_CODE, planStyleCache } from './styleCache'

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
  changes.map((change) =>
    change.kind === 'report' ? `${change.path}:${change.line} ${change.code}` : change.kind
  )

const plan = (text: string, path = 'src/server.ts') => planStyleCache(appOf({ [path]: text }))

describe('planStyleCache', () => {
  it('reports each read of a member only UmberCache has, and edits nothing', () => {
    const changes = plan(
      [
        "import { styleCache } from '@gild-ui/react/engine'",
        'styleCache.key',
        'styleCache.compat = true',
        'Object.keys(styleCache.inserted)',
        'styleCache.sheet.flush()',
        "styleCache['insert']",
        'styleCache?.registered[name]',
        '',
      ].join('\n')
    )
    expect(reportsOf(changes)).toEqual(
      [2, 3, 4, 5, 6, 7].map((line) => `src/server.ts:${line} ${CACHE_CODE}`)
    )
    expect(changes[0].kind === 'report' && changes[0].message).toMatch(
      /^\[CACHE-001\] `styleCache\.key` reads a member of `UmberCache` .*https:\/\/\S+#from-gild-ui-04-to-05$/
    )
    expect(changes[5].kind === 'report' && changes[5].message).toContain(
      '`styleCache.registered[...]`'
    )
  })

  it('follows a renamed import, a namespace and the entry of Vue', () => {
    const changes = plan(
      [
        "import { styleCache as cache } from '@gild-ui/vue/engine'",
        "import * as engine from '@gild-ui/react/engine'",
        "import { 'styleCache' as quoted } from '@gild-ui/react/engine'",
        'cache.inserted',
        'engine.styleCache.sheet',
        "engine['styleCache'].key",
        'quoted.insert',
        '',
      ].join('\n')
    )
    expect(reportsOf(changes)).toEqual(
      [4, 5, 6, 7].map((line) => `src/server.ts:${line} ${CACHE_CODE}`)
    )
  })

  it("leaves what the engine's Cache has, and what is not the imported styleCache", () => {
    const changes = plan(
      [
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
        'engine.styleCache.key',
        'styleServer.key',
        'typed.key',
        'alsoTyped.key',
        '',
      ].join('\n')
    )
    expect(changes).toEqual([])
  })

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
    expect(changes[0].kind === 'report' && changes[0].message).toMatch(
      /^\[PARSE\] .*https:\/\/\S+$/
    )
  })
})
