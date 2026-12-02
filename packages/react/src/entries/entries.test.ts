// @vitest-environment node
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// An entry of the styling system - `@gild-ui/react/keyframes`, say - has no side effect: the engine
// is configured by the app, once, with `configure` of `@gild-ui/react/engine`.
const configure = vi.hoisted(() => vi.fn())
vi.mock('@umber-style/react', async (importOriginal) => {
  const engine = await importOriginal<typeof import('@umber-style/react')>()
  return { ...engine, configure: configure.mockImplementation(engine.configure) }
})

const names = readdirSync(join(import.meta.dirname))
  .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
  .map((file) => file.replace(/\.ts$/, ''))

// Each case imports a fresh copy of the entry and its whole module graph, which takes seconds on a
// busy machine (the commit hook runs every package at once).
const IMPORT_TIMEOUT_MS = 30_000

describe('each entry of the styling system', () => {
  beforeEach(() => {
    vi.resetModules()
    configure.mockClear()
  })

  it('is the 14 names of the contract', () => {
    expect(names).toHaveLength(14)
  })

  it.each(names)(
    '%s leaves the engine to the app: importing it configures nothing',
    async (name) => {
      const entry = await import(`./${name}.ts`)
      expect(Object.keys(entry).length).toBeGreaterThan(0)
      expect(configure).not.toHaveBeenCalled()
    },
    IMPORT_TIMEOUT_MS
  )
})
