import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, parse, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  aliasTarget,
  checkLayers,
  codeFiles,
  HYBRID_REACT_IMPORTS,
  hybridBuilds,
  hybridReactImports,
  hybridSources,
  reactSources,
  internalsDependency,
  oneThemeSyntax,
  phoneBuilds,
  serverOnly,
  sharedIsNeutral,
  specifiersOf,
  typeOnlyOf,
  withoutReact,
} from './layers'

let root: string
const write = (path: string, text: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), text)
}
const manifest = (name: string, fields: object = {}) =>
  write(`${name}/package.json`, JSON.stringify(fields))

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'layers-'))
  manifest('vue')
  manifest('vue-markdown')
  write('packages.md', '')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('specifiersOf', () => {
  it('reads every form that names a module', () => {
    const text = [
      "import { a } from 'a'",
      'import type { B } from "b"',
      "import 'c'",
      "export * from './d'",
      "const e = await import('e')",
      "const f = require('f')",
      "vi.mock('g', () => ({}))",
      "declare module 'h' {}",
      '/// <reference types="i" />',
      'The engine (`react`) is named in prose.',
    ].join('\n')
    expect(specifiersOf(text)).toEqual(['a', 'b', 'c', './d', 'e', 'f', 'g', 'h', 'i'])
  })

  it('takes the spaces each form allows, in the order of the text', () => {
    const text = [
      '/// <reference types="a" />',
      "export { b } from'b'",
      "const c = import ( 'c' )",
      "declare  module\t'd' {}",
      "import  'e'",
    ].join('\n')
    expect(specifiersOf(text)).toEqual(['a', 'b', 'c', 'd', 'e'])
  })

  it('reads no form without its parenthesis or its spaces', () => {
    const text = [
      "const a = require 'a'",
      "vi.mock 'b'",
      "declare module'c'",
      "declaremodule 'd'",
      "<reference types= 'e'",
      "const f = imported('f')",
      "from ('g')",
    ].join('\n')
    expect(specifiersOf(text)).toEqual([])
  })
})

describe('aliasTarget', () => {
  const at = (path: string) => join(root, path)

  it('reads the paths of the nearest tsconfig.json: a pattern, an exact name, a comment', () => {
    write(
      'p/tsconfig.json',
      [
        '{',
        '  // The aliases of the package, as the `imports` skill writes them.',
        '  "compilerOptions": {',
        '    "paths": {',
        '      "#contract/*": ["../contract/src/*"], /* another package\'s sources */',
        '      "#stand-in": ["../native/vitest.native.ts"],',
        '      "#overrides": ["./src/style/overrides.ts"],',
        '      "@gild-ui/shared/*": ["../shared/src/*"]',
        '    }',
        '  }',
        '}',
      ].join('\n')
    )
    const file = at('p/src/A/B/b.ts')
    expect(aliasTarget(file, '#contract/entryTests')).toBe(at('contract/src/entryTests'))
    expect(aliasTarget(file, '#stand-in')).toBe(at('native/vitest.native.ts'))
    expect(aliasTarget(file, '#overrides')).toBe(at('p/src/style/overrides.ts'))
    expect(aliasTarget(file, '#overridesX')).toBeUndefined()
    expect(aliasTarget(file, '#vue/x')).toBeUndefined()
  })

  it('names nothing for a package name, or without a tsconfig.json or its paths', () => {
    write('p/tsconfig.json', '{ "compilerOptions": { "paths": { "@gild-ui/shared/*": ["x/*"] } } }')
    write('q/tsconfig.json', '{}')
    write('r/tsconfig.json', '{ "compilerOptions": {} }')
    expect(aliasTarget(at('p/src/a.ts'), '@gild-ui/shared/x')).toBeUndefined()
    expect(aliasTarget(at('q/src/a.ts'), '#x')).toBeUndefined()
    expect(aliasTarget(at('r/src/a.ts'), '#x')).toBeUndefined()
    expect(aliasTarget(at('s/src/a.ts'), '#x')).toBeUndefined()
  })

  it('reads a `#...` from the imports of the nearest package.json, as a relative import names it', () => {
    manifest('p', {
      imports: {
        '#root/*': { types: ['./*.ts', './*'], default: './*' },
        '#src/*': {
          types: ['./src/*.ts', './src/*.tsx', './src/*/index.ts', './src/*/index.tsx'],
          default: './src/*',
        },
        '#none': null,
        '#empty': [],
      },
    })
    write('p/src/utils/x.ts', '')
    write('p/src/Button/Button.tsx', '')
    write('p/src/Button/index.ts', '')
    write('p/scripts/gen.mjs', '')
    const file = at('p/src/A/B/b.ts')
    expect(aliasTarget(file, '#src/utils/x')).toBe(at('p/src/utils/x'))
    expect(aliasTarget(file, '#src/Button/Button')).toBe(at('p/src/Button/Button'))
    expect(aliasTarget(file, '#src/Button')).toBe(at('p/src/Button'))
    expect(aliasTarget(file, '#src/Missing')).toBe(at('p/src/Missing'))
    expect(aliasTarget(file, '#root/scripts/gen.mjs')).toBe(at('p/scripts/gen'))
    expect(aliasTarget(file, '#none')).toBeUndefined()
    expect(aliasTarget(file, '#empty')).toBeUndefined()
    expect(aliasTarget(file, '#other/x')).toBeUndefined()
    expect(aliasTarget(file, 'src/utils/x')).toBeUndefined()
  })

  it('takes the paths of tsconfig.json before the imports, and names nothing without a package.json', () => {
    manifest('p', { imports: { '#src/*': './src/*' } })
    write(
      'p/tsconfig.json',
      '{ "compilerOptions": { "paths": { "#contract/*": ["../contract/src/*"] } } }'
    )
    manifest('q')
    const file = at('p/src/a.ts')
    expect(aliasTarget(file, '#contract/entryTests')).toBe(at('contract/src/entryTests'))
    expect(aliasTarget(file, '#src/b')).toBe(at('p/src/b'))
    expect(aliasTarget(at('q/src/a.ts'), '#src/b')).toBeUndefined()
    // A folder with no package.json above it, up to the root of the file system.
    expect(aliasTarget(join(parse(root).root, 'a.ts'), '#src/b')).toBeUndefined()
  })
})

describe('codeFiles', () => {
  it('lists the code at any depth, but node_modules, coverage and the folders skipped', () => {
    write('p/src/a.ts', '')
    write('p/src/b/c.vue', '')
    write('p/src/README.md', '')
    write('p/dist/d.mjs', '')
    write('p/node_modules/x/e.js', '')
    write('p/coverage/f.js', '')
    const found = codeFiles(join(root, 'p'), ['dist']).map((file) => file.slice(root.length + 1))
    expect(found.map((file) => file.replaceAll('\\', '/')).sort()).toEqual([
      'p/src/a.ts',
      'p/src/b/c.vue',
    ])
  })

  it('finds nothing in a folder that does not exist', () => {
    expect(codeFiles(join(root, 'none'))).toEqual([])
  })
})

describe('sharedIsNeutral', () => {
  it('names a framework, a binding of the engine, and a path out of the package', () => {
    write(
      'shared/src/a.ts',
      [
        "import type { ReactNode } from 'react'",
        "import { h } from 'vue'",
        "import 'react-dom/server'",
        "import { styled } from '@umber-style/react-native'",
        "import type { C } from '../../react/src/theme/components'",
        "import { b } from './b'",
        "import { core } from '@umber-style/core'",
        "import { theme } from '@gild-ui/core/theme'",
        "import type { T } from '#theme-components'",
      ].join('\n')
    )
    expect(sharedIsNeutral(root).problems).toEqual([
      'shared/src/a.ts imports react',
      'shared/src/a.ts imports vue',
      'shared/src/a.ts imports react-dom/server',
      'shared/src/a.ts imports @umber-style/react-native',
      'shared/src/a.ts imports ../../react/src/theme/components',
    ])
  })

  it('passes neutral code', () => {
    write('shared/src/a.ts', "import { b } from './b'\nimport { c } from '../src/c'\n")
    expect(sharedIsNeutral(root)).toEqual({ name: 'shared-is-neutral', problems: [] })
  })
})

describe('withoutReact', () => {
  it('names React in the code, built or not, and in the manifest', () => {
    write('react/src/a.ts', '')
    write('react-markdown/src/b.ts', '')
    write('vue/src/a.ts', "import { createElement } from 'react'\nimport '../../react/src/a'\n")
    write('vue/type-tests/b.ts', "import type { ButtonProps } from '@gild-ui/react/Button'\n")
    write('vue/dist/c.d.mts', '/// <reference types="react" />\nimport "@umber-style/react";\n')
    write('vue/vitest.setup.ts', "import '../react-markdown/src/b'\nimport { h } from 'vue'\n")
    manifest('vue', {
      dependencies: { '@types/react': '1', '@umber-style/vue': '1' },
      devDependencies: { '@gild-ui/react-markdown': '1', 'react-dom': '1', vue: '3' },
    })
    write(
      'vue-markdown/src/c.test.ts',
      "import { Preview } from '@gild-ui/react-markdown/Preview'\n"
    )
    manifest('vue-markdown', { devDependencies: { react: '19', '@gild-ui/vue': '1' } })
    expect(
      withoutReact(root)
        .problems.map((line) => line.replaceAll('\\', '/'))
        .sort()
    ).toEqual(
      [
        'vue/src/a.ts imports react',
        'vue/src/a.ts imports ../../react/src/a',
        'vue/type-tests/b.ts imports @gild-ui/react/Button',
        'vue/dist/c.d.mts imports react',
        'vue/dist/c.d.mts imports @umber-style/react',
        'vue/vitest.setup.ts imports ../react-markdown/src/b',
        'vue/package.json has @types/react in dependencies',
        'vue/package.json has @gild-ui/react-markdown in devDependencies',
        'vue/package.json has react-dom in devDependencies',
        'vue-markdown/src/c.test.ts imports @gild-ui/react-markdown/Preview',
        'vue-markdown/package.json has react in devDependencies',
      ].sort()
    )
  })

  it('names React by an alias of its sources', () => {
    write('react/src/Button/Button.types.ts', '')
    write(
      'vue/tsconfig.json',
      '{ "compilerOptions": { "paths": { "#web/*": ["../react/src/*"] } } }'
    )
    write('vue/src/a.ts', "import type { A } from '#web/Button/Button.types'\n")
    expect(withoutReact(root).problems.map((line) => line.replaceAll('\\', '/'))).toEqual([
      'vue/src/a.ts imports #web/Button/Button.types',
    ])
  })

  it('passes a package that names no React', () => {
    write('vue/src/a.ts', "import { h } from 'vue'\nimport { b } from './b'\n")
    manifest('vue', { dependencies: { vue: '3' } })
    expect(withoutReact(root)).toEqual({ name: 'vue-without-react', problems: [] })
  })
})

describe('reactSources', () => {
  it('names an import of the sources of React, or of React markdown, by any package', () => {
    write('react/src/Flex/index.ts', '')
    write('react/src/Paper/Paper.tsx', '')
    write('react/src/a.ts', "import '../../react-native/src/x'\n")
    write(
      'react-native/src/a.ts',
      [
        "export * from '../../react/src/Flex'",
        "import type { AProps } from '../../react/src/A/A.types'",
        "import { ok } from '../../react/package.json'",
        "import { styled } from '@gild-ui/react-core/style/styled'",
        "import { Button } from '@gild-ui/react/Button'",
      ].join('\n')
    )
    write('react-native/dist/a.mjs', "import '../../react/src/Paper/Paper'\n")
    write('vue-markdown/src/a.ts', "import { e } from '../../react-markdown/src/tree/elements'\n")
    write('react-markdown/src/b.ts', "import { e } from './tree/elements'\n")
    write('cli/src/a.ts', "import { e } from '../../react-markdown/src/tree/elements'\n")
    write('vue/src/a.ts', "import { Paper } from '../../react/src/Paper/Paper'\nimport 'react'\n")
    write('contract/src/a.test.ts', "import { Paper } from '../../react/src/Paper/Paper'\n")
    expect(
      reactSources(root)
        .problems.map((line) => line.replaceAll('\\', '/'))
        .sort()
    ).toEqual([
      'cli/src/a.ts imports ../../react-markdown/src/tree/elements',
      'react-native/src/a.ts imports ../../react/src/A/A.types',
      'react-native/src/a.ts imports ../../react/src/Flex',
      'vue-markdown/src/a.ts imports ../../react-markdown/src/tree/elements',
      'vue/src/a.ts imports ../../react/src/Paper/Paper',
    ])
  })

  it('names an import of the React package by the code the React packages share', () => {
    write(
      'react-core/src/a.ts',
      [
        "import { Button } from '@gild-ui/react/Button'",
        "import { useTheme } from '@gild-ui/react'",
        "import { x } from '@gild-ui/react-native'",
        "import { theme } from '@gild-ui/core/theme'",
      ].join('\n')
    )
    expect(
      reactSources(root)
        .problems.map((line) => line.replaceAll('\\', '/'))
        .sort()
    ).toEqual([
      'react-core/src/a.ts imports @gild-ui/react',
      'react-core/src/a.ts imports @gild-ui/react/Button',
    ])
  })
})

describe('typeOnlyOf', () => {
  it('names the modules named in type-only statements and in no other', () => {
    const text = [
      "import type { A } from './a'",
      "export type * from './b'",
      "export type * as C from './c'",
      "import type D from './d'",
      "import type { E } from './e'",
      "import { e } from './e'",
      "import { type F } from './f'",
    ].join('\n')
    expect([...typeOnlyOf(text)].sort()).toEqual(['./a', './b', './c', './d'])
  })
})

describe('reactSources, for the hybrid package', () => {
  // A module named at run time anywhere in a file is not type-only in it: each line that names it is named.
  it('lets it import the listed modules of react-core, and the types of a component, type-only', () => {
    write(
      'react-hybrid/src/View/index.ts',
      [
        "export type * from '@gild-ui/react-core/View/View.types'",
        "import type { ViewProps } from '@gild-ui/react-core/View/View.types'",
        "import { usePagination } from '@gild-ui/react-core/Pagination/hooks/usePagination'",
        "import { TabsContext } from '@gild-ui/react-core/Tabs/TabsContext'",
        "import { styled } from '@umber-style/react-hybrid'",
      ].join('\n')
    )
    write(
      'react-hybrid/src/Tabs/index.ts',
      [
        "import type { TabsProps } from '@gild-ui/react-core/Tabs/Tabs/Tabs.types'",
        "import { types } from '@gild-ui/react-core/Tabs/Tabs/Tabs.types'",
      ].join('\n')
    )
    expect(
      reactSources(root)
        .problems.map((line) => line.replaceAll('\\', '/'))
        .sort()
    ).toEqual([
      'react-hybrid/src/Tabs/index.ts imports @gild-ui/react-core/Tabs/Tabs/Tabs.types',
      'react-hybrid/src/Tabs/index.ts imports @gild-ui/react-core/Tabs/Tabs/Tabs.types',
      'react-hybrid/src/View/index.ts imports @gild-ui/react-core/Tabs/TabsContext',
    ])
  })
})

describe('reactSources, by the aliases', () => {
  it('reads an alias of tsconfig.json or package.json as the file it names', () => {
    write('react/src/View/View.types.ts', '')
    write(
      'react-hybrid/tsconfig.json',
      '{ "compilerOptions": { "paths": { "#web/*": ["../react/src/*"] } } }'
    )
    manifest('react-hybrid', { imports: { '#src/*': './src/*' } })
    write(
      'react-hybrid/src/View/index.ts',
      [
        "export type * from '#web/View/View.types'",
        "import { useTheme } from '#src/engine/styleEngine'",
      ].join('\n')
    )
    manifest('react-native', { imports: { '#web/*': './../react/src/*' } })
    write('react-native/src/a.ts', "import { Paper } from '#web/Paper/Paper'\n")
    expect(
      reactSources(root)
        .problems.map((line) => line.replaceAll('\\', '/'))
        .sort()
    ).toEqual([
      'react-hybrid/src/View/index.ts imports #web/View/View.types',
      'react-native/src/a.ts imports #web/Paper/Paper',
    ])
  })
})

describe('hybridReactImports', () => {
  it('holds each listed module, and all it runs, to touch no DOM and no engine', () => {
    write(
      'react-core/src/ok/useOk.ts',
      "import { useState } from 'react'\nimport { pure } from './pure'\n"
    )
    write(
      'react-core/src/ok/pure.ts',
      "import type { T } from '../styleEngine'\nexport const pure = 1\n"
    )
    write('react-core/src/ok/index.tsx', "export * from './useOk'\nexport * from './pure'\n")
    write('react-core/src/dom/useDom.ts', "import { createPortal } from 'react-dom'\n")
    write('react-core/src/dom/useWindow.ts', 'export const width = () => window.innerWidth\n')
    write('react-core/src/dom/useStyle.ts', "import { styled } from '../style/styled'\n")
    write('react-core/src/dom/useEngine.ts', "import { css } from '@umber-style/react'\n")
    write('react-core/src/dom/useOutside.ts', "import { x } from '../../../shared/src/x'\n")
    expect(
      hybridReactImports(root, [
        'ok',
        'ok/useOk',
        'dom/useDom',
        'dom/useWindow',
        'dom/useStyle',
        'dom/useEngine',
        'dom/useOutside',
        'missing/useMissing',
      ]).problems
    ).toEqual([
      'react-core/src/dom/useDom imports react-dom',
      'react-core/src/dom/useWindow reads the browser',
      'react-core/src/dom/useStyle imports ../style/styled',
      'react-core/src/dom/useEngine imports @umber-style/react',
      'react-core/src/dom/useOutside imports ../../../shared/src/x',
      'react-core/src/missing/useMissing is not a module',
    ])
  })

  it('follows the aliases of the React package', () => {
    manifest('react-core', { imports: { '#src/*': './src/*' } })
    write('react-core/src/ok/useOk.ts', "import { pure } from '#src/ok/pure'\n")
    write('react-core/src/ok/pure.ts', "import { styled } from '#src/style/styled'\n")
    write('react-core/src/dom/useDom.ts', "import { x } from '#src/dom/x'\n")
    write('react-core/src/dom/x.ts', 'export const x = document.body\n')
    expect(hybridReactImports(root, ['ok/useOk', 'dom/useDom']).problems).toEqual([
      'react-core/src/ok/pure imports #src/style/styled',
      'react-core/src/dom/x reads the browser',
    ])
  })

  it('passes with nothing listed', () => {
    expect(hybridReactImports(root, [])).toEqual({ name: 'hybrid-react-imports', problems: [] })
  })

  it('passes the modules of the list as they are in the repository', () => {
    const packages = fileURLToPath(new URL('../..', import.meta.url))
    expect(HYBRID_REACT_IMPORTS).toEqual([
      'NumberInput/hooks/useNumberInput',
      'Pagination/hooks/usePagination',
      'Table/TableControl/TableControl',
      'Table/hooks/useTablePagination',
      'Table/hooks/useTableSelection',
      'Table/hooks/useTableSort',
    ])
    expect(hybridReactImports(packages).problems).toEqual([])
  })
})

describe('hybridSources', () => {
  it('keeps each platform to its files, and the engine to its doors', () => {
    write('react-native/vitest.react-native.ts', '')
    write('react-native/src/x.ts', '')
    write('react-hybrid/vitest.config.ts', "import '../react-native/vitest.react-native.ts'\n")
    write(
      'react-hybrid/test/platform.native.ts',
      "import { call } from '../../react-native/vitest.react-native'\nimport 'react-native'\n"
    )
    write('react-hybrid/test/wrong.ts', "import { x } from '../../react-native/src/x'\n")
    write(
      'react-hybrid/tsconfig.json',
      '{ "compilerOptions": { "paths": { "#stand-in": ["../react-native/vitest.react-native.ts"], "#native/*": ["../react-native/src/*"] } } }'
    )
    write(
      'react-hybrid/test/aliased.ts',
      "import { x } from '#native/x'\nimport { y } from '#stand-in'\n"
    )
    write(
      'react-hybrid/src/base/View.tsx',
      "import { styled } from '@umber-style/react'\nconst Div = styled('div')()\n"
    )
    write(
      'react-hybrid/src/base/View.native.tsx',
      "import { View } from 'react-native'\nimport '@umber-style/react-native'\n"
    )
    write(
      'react-hybrid/src/engine/styleEngine.ts',
      "import { styled } from '@umber-style/react-hybrid'\n"
    )
    write('react-hybrid/src/engine/bridge.ts', "declare module '@umber-style/react-hybrid' {}\n")
    write(
      'react-hybrid/src/engine/themeScript.ts',
      "export { ThemeScript } from '@umber-style/react-hybrid'\nexport { themeScript } from '@umber-style/core'\n"
    )
    write(
      'react-hybrid/src/engine/animated.native.ts',
      "import '@umber-style/react-native/animated'\n"
    )
    write('react-hybrid/src/engine/animated.ts', 'export {}\n')
    write(
      'react-hybrid/src/engine/engine.test.tsx',
      "import { resetForTests } from '@umber-style/react-hybrid/testing'\n"
    )
    write(
      'react-hybrid/src/engine/index.ts',
      "import { rtl } from '@umber-style/rtl'\nimport '@umber-style/is-prop-valid/react'\nimport { transition } from '@umber-style/motion'\n"
    )
    write(
      'react-hybrid/src/View/View.tsx',
      [
        "import { View } from 'react-native'",
        "import { css } from '@umber-style/react'",
        "import { createPortal } from 'react-dom'",
        "import { styled } from '@umber-style/react-hybrid'",
        "import { resetForTests } from '@umber-style/react-hybrid/testing'",
        "import { themeScript } from '@umber-style/core'",
        "import { css as plain } from 'umber-style'",
        "import { styled as raw } from '@umber-style/styled'",
        "const Box = styled('section')()",
      ].join('\n')
    )
    write('react-hybrid/src/View/View.test.tsx', "const Div = styled('div')()\n")
    write('react-hybrid/dist/web/a.mjs', "import 'react-native'\n")
    expect(
      hybridSources(root)
        .problems.map((line) => line.replaceAll('\\', '/'))
        .sort()
    ).toEqual([
      'src/View/View.tsx imports @umber-style/core',
      'src/View/View.tsx imports @umber-style/react',
      'src/View/View.tsx imports @umber-style/react-hybrid',
      'src/View/View.tsx imports @umber-style/react-hybrid/testing',
      'src/View/View.tsx imports @umber-style/styled',
      'src/View/View.tsx imports react-dom',
      'src/View/View.tsx imports react-native',
      'src/View/View.tsx imports umber-style',
      'src/View/View.tsx styles the tag section',
      'test/aliased.ts imports #native/x',
      'test/wrong.ts imports ../../react-native/src/x',
    ])
  })

  it('passes with no hybrid package', () => {
    expect(hybridSources(root)).toEqual({ name: 'hybrid-sources', problems: [] })
  })
})

describe('hybridBuilds', () => {
  it("names a build that imports the other platform's packages", () => {
    write('react-hybrid/dist/web/a.mjs', 'import "react-native";\nimport "@umber-style/react";\n')
    write('react-hybrid/dist/web/b.d.mts', 'import "@umber-style/is-prop-valid/react-native";\n')
    write(
      'react-hybrid/dist/native/a.mjs',
      'import "@umber-style/react";\nimport "@umber-style/react-native";\n'
    )
    write(
      'react-hybrid/dist/native/b.cjs',
      'require("react-dom");\nrequire("@umber-style/react-hybrid");\n'
    )
    write('react-hybrid/dist/native/c.mjs', 'import "@umber-style/is-prop-valid/react";\n')
    expect(
      hybridBuilds(root)
        .problems.map((line) => line.replaceAll('\\', '/'))
        .sort()
    ).toEqual([
      'react-hybrid/dist/native/a.mjs imports @umber-style/react',
      'react-hybrid/dist/native/b.cjs imports react-dom',
      'react-hybrid/dist/native/c.mjs imports @umber-style/is-prop-valid/react',
      'react-hybrid/dist/web/a.mjs imports react-native',
      'react-hybrid/dist/web/b.d.mts imports @umber-style/is-prop-valid/react-native',
    ])
  })
})

describe('internalsDependency', () => {
  it('names a built file that imports an internal package it does not depend on, or names it in a declaration', () => {
    manifest('react', { dependencies: { '@gild-ui/shared': 'workspace:^' } })
    write('react/dist/a.mjs', 'import { x } from "@gild-ui/shared/theme/themes";\n')
    write('react/dist/a.d.mts', 'import { T } from "@gild-ui/shared/theme/themes";\n')
    write('vue/dist/b.mjs', 'import { x } from "@gild-ui/shared";\nimport "@gild-ui/core";\n')
    write('vue/dist/b.d.mts', 'import { T } from "#theme-components";\n')
    write('vue/src/c.ts', "import { x } from '@gild-ui/shared/theme/themes'\n")
    write('notes.txt', '')
    expect(
      internalsDependency(root)
        .problems.map((line) => line.replaceAll('\\', '/'))
        .sort()
    ).toEqual([
      'react/dist/a.d.mts names @gild-ui/shared/theme/themes: compile its types in',
      'vue/dist/b.d.mts imports #theme-components',
      'vue/dist/b.mjs imports @gild-ui/shared, not in the dependencies of vue',
    ])
  })

  it('takes a built package that lists no dependencies', () => {
    write('next/package.json', '{}')
    write('next/dist/a.mjs', 'import "@gild-ui/shared/x";\n')
    expect(internalsDependency(root).problems.map((line) => line.replaceAll('\\', '/'))).toEqual([
      'next/dist/a.mjs imports @gild-ui/shared/x, not in the dependencies of next',
    ])
  })
})

describe('phoneBuilds', () => {
  it('names a module of the family that a bundle of the web resolves by no react-native condition', () => {
    const phone = { 'react-native': { import: './dist/native/x.mjs' }, import: './dist/web/x.mjs' }
    manifest('react-core', {
      exports: { './style/styled': './src/style/styled.ts' },
      publishConfig: {
        exports: {
          './style/styled': phone,
          './Flex': [phone],
          './native/*': {
            browser: null,
            import: { types: './dist/web/*.d.mts', default: './dist/native/*.mjs' },
          },
        },
      },
    })
    manifest('react-native', {
      exports: { '.': './src/index.ts', './View': './src/View/index.ts' },
    })
    manifest('shared', { publishConfig: {}, exports: { './hidden': null, './*': './src/*.ts' } })
    manifest('core')
    write(
      'react-native/dist/a.mjs',
      [
        'import { styled } from "@gild-ui/react-core/native/style/styled";',
        'import { useTheme } from "@gild-ui/react-core/style/styled";',
        'import { themes } from "@gild-ui/shared/theme/themes";',
        'import { hidden } from "@gild-ui/shared/hidden";',
        'import { View } from "react-native";',
      ].join('\n')
    )
    write(
      'react-native/dist/a.cjs',
      'require("@gild-ui/react-core/Flex");\nrequire("@gild-ui/gone");\n'
    )
    write('react-native/dist/a.d.mts', 'import { T } from "@gild-ui/react-core/style/styled";\n')
    write(
      'react-native-markdown/dist/b.mjs',
      'import "@gild-ui/react-native";\nimport "@gild-ui/react-native/View";\nimport "@gild-ui/core/theme";\n'
    )
    expect(
      phoneBuilds(root)
        .problems.map((line) => line.replaceAll('\\', '/'))
        .sort()
    ).toEqual([
      'react-native-markdown/dist/b.mjs imports @gild-ui/core/theme, which is not published',
      'react-native/dist/a.cjs imports @gild-ui/gone, not a package of packages/',
      "react-native/dist/a.cjs imports @gild-ui/react-core/Flex, which a bundle of the web resolves to the web's build",
      "react-native/dist/a.mjs imports @gild-ui/react-core/style/styled, which a bundle of the web resolves to the web's build",
      'react-native/dist/a.mjs imports @gild-ui/shared/hidden, which is not published',
    ])
  })
})

describe('oneThemeSyntax', () => {
  it("names a declaration that copies ThemeSyntax, and one of a markdown package that adds to the theme without loading the core's", () => {
    write('core/dist/syntax.d.mts', 'export interface ThemeSyntax { base: string }\n')
    write(
      'shared/dist/markdown/codeBlockData.d.mts',
      'export interface ThemeSyntax { base: string }\n'
    )
    write(
      'react-markdown/dist/themeTypes.d.mts',
      'import "@gild-ui/core/syntax";\ndeclare module "@gild-ui/core/internal" {}\n'
    )
    write('react-markdown/dist/themeTypes.d.cts', 'declare module "@gild-ui/react" {}\n')
    write('react-markdown/dist/themeTypes.cjs', 'declare module "@gild-ui/react" {}\n')
    write('react-markdown/dist/Editor.d.mts', 'import "./themeTypes.mjs";\n')
    write('vue-markdown/dist/index.d.mts', "declare module '@gild-ui/vue' {}\n")
    write('react/dist/index.d.mts', 'declare module "@gild-ui/core/internal" {}\n')
    expect(
      oneThemeSyntax(root)
        .problems.map((line) => line.replaceAll('\\', '/'))
        .sort()
    ).toEqual([
      'react-markdown/dist/themeTypes.d.cts adds to the theme and does not import @gild-ui/core/syntax',
      'shared/dist/markdown/codeBlockData.d.mts declares ThemeSyntax: import it from @gild-ui/core/syntax',
      'vue-markdown/dist/index.d.mts adds to the theme and does not import @gild-ui/core/syntax',
    ])
  })
})

describe('serverOnly', () => {
  const dist = (base: string) => ({
    import: { types: `./dist/${base}.d.mts`, default: `./dist/${base}.mjs` },
    require: { types: `./dist/${base}.d.cts`, default: `./dist/${base}.cjs` },
  })
  const lines = () =>
    serverOnly(root)
      .problems.map((line) => line.replaceAll('\\', '/'))
      .sort()

  beforeEach(() =>
    manifest('web', {
      exports: { '.': './src/index.ts', './server': './src/server/index.ts' },
      publishConfig: {
        exports: { '.': dist('index'), './server': { browser: null, ...dist('server') } },
      },
    })
  )

  it('lets the module of an entry closed to the browser, and the tests, load a server module', () => {
    write(
      'web/src/server/index.ts',
      "export { withThemeCookies } from '@umber-style/server/request'\n"
    )
    write('web/src/server/index.test.ts', "import 'node:async_hooks'\n")
    write('web/src/index.ts', "export { themeCookie } from '@umber-style/server/cookie'\n")
    write(
      'web/dist/server.mjs',
      'export { withThemeCookies } from "@umber-style/server/request";\n'
    )
    write(
      'web/dist/server.d.cts',
      'export { withThemeCookies } from "@umber-style/server/request";\n'
    )
    write('web/dist/index.mjs', 'export { themeCookie } from "@umber-style/server/cookie";\n')
    write('notes/README.md', "import 'node:async_hooks'\n")
    // A package published from `dist` alone: its closed entry has no source in `exports`.
    manifest('built', {
      publishConfig: { exports: { './server': { browser: null, ...dist('server') } } },
    })
    write('built/dist/server.cjs', 'exports.x = require("@umber-style/server/request");\n')
    expect(lines()).toEqual([])
    // A folder named by a relative path reads the same.
    expect(serverOnly(relative(process.cwd(), root)).problems).toEqual([])
  })

  it('names any other file that loads a server module, or imports the module of such an entry', () => {
    write('web/src/server/index.ts', 'export {}\n')
    write('web/src/index.ts', "export * from './server'\n")
    write('web/src/cookie.ts', "import { AsyncLocalStorage } from 'node:async_hooks'\n")
    write('web/dist/index.mjs', 'import "./server.mjs";\nimport "async_hooks";\n')
    write('web/dist/chunk.cjs', 'require("@umber-style/server/request");\n')
    write('plain/src/a.ts', "import '@umber-style/server/request'\n")
    manifest('plain')
    expect(lines()).toEqual([
      'plain/src/a.ts imports @umber-style/server/request, which only a server may load: import it in an entry closed to the browser',
      'web/dist/chunk.cjs imports @umber-style/server/request, which only a server may load: import it in an entry closed to the browser',
      'web/dist/index.mjs imports ./server.mjs, an entry closed to the browser',
      'web/dist/index.mjs imports async_hooks, which only a server may load: import it in an entry closed to the browser',
      'web/src/cookie.ts imports node:async_hooks, which only a server may load: import it in an entry closed to the browser',
      'web/src/index.ts imports ./server, an entry closed to the browser',
    ])
  })
})

describe('checkLayers', () => {
  it('runs every guard', () => {
    for (const path of HYBRID_REACT_IMPORTS) write(`react-core/src/${path}.ts`, 'export {}\n')
    expect(checkLayers(root)).toEqual([
      { name: 'shared-is-neutral', problems: [] },
      { name: 'vue-without-react', problems: [] },
      { name: 'react-sources', problems: [] },
      { name: 'internals-dependency', problems: [] },
      { name: 'hybrid-react-imports', problems: [] },
      { name: 'hybrid-sources', problems: [] },
      { name: 'hybrid-builds', problems: [] },
      { name: 'phone-builds', problems: [] },
      { name: 'one-theme-syntax', problems: [] },
      { name: 'server-only', problems: [] },
    ])
  })
})
