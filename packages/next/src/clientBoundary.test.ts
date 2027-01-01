import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'

// `StyleRegistry` is a client component, and the root layout that renders it is a server component.
// An app's bundler decides from the first line of each built file: the engine's module starts with
// `'use client'`, so the layout gets the registry as a reference to a client component (through the
// engine's `react-server` build, which hands it the theme choices of the request). This entry is a
// re-export with no directive of its own, as `Direction` of `@gild-ui/react` is: a layout imports it,
// and Next.js picks the engine's build for it. This reads the build and the engine's.
const dist = join(process.cwd(), 'dist')
const directive = '"use client";'
const require = createRequire(join(process.cwd(), 'package.json'))
// The engine's package does not export its manifest: its folder is the one above its built file.
const engineDir = dirname(dirname(require.resolve('@umber-style/next')))
const engine = JSON.parse(readFileSync(join(engineDir, 'package.json'), 'utf8')) as {
  exports: { '.': Record<'import' | 'require', { default: string }> }
}

const specifiers = {
  '.mjs': /(?:from|import)\s+"([^"]+)"/g,
  '.cjs': /require\("([^"]+)"\)/g,
} as const

describe.each([
  ['.mjs', 'import'],
  ['.cjs', 'require'],
] as const)('the %s build', (extension, condition) => {
  const code = readFileSync(join(dist, `index${extension}`), 'utf8')

  it('adds no directive of its own', () => {
    expect(code).not.toContain('use client')
  })

  it('imports the engine registry and nothing else', () => {
    expect([...code.matchAll(specifiers[extension])].map(([, specifier]) => specifier)).toEqual([
      '@umber-style/next',
    ])
  })

  it("reaches the engine's module, which starts with the directive", () => {
    const file = join(engineDir, engine.exports['.'][condition].default)
    expect(readFileSync(file, 'utf8').startsWith(directive)).toBe(true)
  })
})
