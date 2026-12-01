// @vitest-environment node
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { resetForTests } from '@umber-style/react/testing'
import { describe, expect, it } from 'vitest'
import { baseTheme, createTheme } from '@gild-ui/core/theme'
import { configure } from './engine/configure'

// Importing a component only defines it: nothing reads the engine, so an app that imports its
// components before it calls `setup()` (a test file, a bundler that loads modules in any order)
// still configures the engine afterwards, with no `configure must be called before the default
// style is used`.
// `next` and `server` are entries of an app's server, which load Next.js and the extraction.
const NOT_COMPONENTS = new Set(['next', 'server'])
const folders = readdirSync(import.meta.dirname, { withFileTypes: true })
  .filter(
    (entry) =>
      entry.isDirectory() &&
      !NOT_COMPONENTS.has(entry.name) &&
      existsSync(join(import.meta.dirname, entry.name, 'index.ts'))
  )
  .map((entry) => entry.name)
const IMPORT_TIMEOUT_MS = 120_000

describe('the components of the package', () => {
  it(
    'bind no engine when they are imported, so configure still takes its options',
    async () => {
      resetForTests()
      for (const folder of folders) await import(`./${folder}/index.ts`)
      expect(folders.length).toBeGreaterThan(50)
      expect(() =>
        configure({ serverTheme: createTheme(baseTheme, { name: 'late' }) })
      ).not.toThrow()
    },
    IMPORT_TIMEOUT_MS
  )
})
