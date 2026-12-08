import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  checkLayers,
  codeFiles,
  reactSources,
  sharedBundled,
  sharedIsNeutral,
  specifiersOf,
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

  it('passes a package that names no React', () => {
    write('vue/src/a.ts', "import { h } from 'vue'\nimport { b } from './b'\n")
    manifest('vue', { dependencies: { vue: '3' } })
    expect(withoutReact(root)).toEqual({ name: 'vue-without-react', problems: [] })
  })
})

describe('reactSources', () => {
  it('names an import of the sources of React, or of React markdown, by a package not listed', () => {
    write('react/src/Flex/index.ts', '')
    write('react/src/Paper/Paper.tsx', '')
    write('react/src/a.ts', "import '../../react-native/src/x'\n")
    write(
      'react-native/src/a.ts',
      [
        "export * from '../../react/src/Flex'",
        "export * from '../../react/src/Flex/index.ts'",
        "import { styled } from '../../react/src/style/styled'",
        "import { Paper } from '../../react/src/Paper/Paper'",
        "import * as all from '../../react/src'",
        "import { ok } from '../../react/package.json'",
        "import type { AProps } from '../../react/src/A/A.types'",
        "import type { BProps } from '../../react/src/A/B/B.types.ts'",
        "import { useA } from '../../react/src/A/useA'",
        "import { types } from '../../react/src/a.types'",
        "import type { FadeProps } from '../../react/src/Fade/Fade'",
        "import { AContext } from '../../react/src/A/AContext'",
        "import { context } from '../../react/src/A/context'",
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
      'react-native/src/a.ts imports ../../react/src',
      'react-native/src/a.ts imports ../../react/src/A/context',
      'react-native/src/a.ts imports ../../react/src/A/useA',
      'react-native/src/a.ts imports ../../react/src/Paper/Paper',
      'react-native/src/a.ts imports ../../react/src/a.types',
      'vue-markdown/src/a.ts imports ../../react-markdown/src/tree/elements',
      'vue/src/a.ts imports ../../react/src/Paper/Paper',
    ])
  })
})

describe('sharedBundled', () => {
  it('names a built file that imports @gild-ui/shared or its map', () => {
    write('react/dist/a.mjs', 'import { x } from "@gild-ui/shared/theme/themes";\n')
    write('vue/dist/b.d.mts', 'import { T } from "#theme-components";\nimport "@gild-ui/core";\n')
    write('vue/src/c.ts', "import { x } from '@gild-ui/shared/theme/themes'\n")
    expect(
      sharedBundled(root)
        .problems.map((line) => line.replaceAll('\\', '/'))
        .sort()
    ).toEqual([
      'react/dist/a.mjs imports @gild-ui/shared/theme/themes',
      'vue/dist/b.d.mts imports #theme-components',
    ])
  })
})

describe('checkLayers', () => {
  it('runs every guard', () => {
    expect(checkLayers(root)).toEqual([
      { name: 'shared-is-neutral', problems: [] },
      { name: 'vue-without-react', problems: [] },
      { name: 'react-sources', problems: [] },
      { name: 'shared-bundled', problems: [] },
    ])
  })
})
