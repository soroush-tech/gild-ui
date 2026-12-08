// The test of a package's entries against the export lists of the contract, which the Vue and React
// Native packages and their markdown packages each run (`src/exports.test.ts`): written once here.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/** What an entry exports: its values and its types. */
export interface Names {
  values: string[]
  types: string[]
}

// This module's own file URL: given to `new URL` as a name, as the bundler of the tests rewrites
// `new URL(path, import.meta.url)` into the URL of an asset it serves.
const here = import.meta.url

/** The entries of the export list of `name` (`exports/<name>.json`), by subpath. */
export const exportList = (name: string): Record<string, Names> =>
  (
    JSON.parse(readFileSync(fileURLToPath(new URL(`../exports/${name}.json`, here)), 'utf8')) as {
      entries: Record<string, Names>
    }
  ).entries

/** The module of each entry of a package, by subpath. */
export type Modules = Record<string, object>

/**
 * Loads the module of each entry of `own`, one after the other: `load` imports a file of the package's
 * `src` - `./index.ts` for `.`, and `./<Name>/index.ts` for `./<Name>`, as its `package.json` exports them.
 */
export const loadEntries = async (
  own: Record<string, Names>,
  load: (file: string) => Promise<object>
): Promise<Modules> => {
  const modules: Modules = {}
  for (const entry of Object.keys(own))
    modules[entry] = await load(entry === '.' ? './index.ts' : `${entry}/index.ts`)
  return modules
}

const none: Names = { values: [], types: [] }
const without = (names: string[], removed: string[]) =>
  names.filter((name) => !removed.includes(name))
const sorted = (names: string[]) => names.toSorted((a, b) => a.localeCompare(b))

/** How a package's entries are held to the web's: see `describeEntries`. */
export interface EntryContract {
  /** The module of each entry, from `loadEntries`. */
  modules: Modules
  /** The export list of the package. */
  own: Record<string, Names>
  /** The export list of the React package it has the names of. */
  web: Record<string, Names>
  /** What an entry has and the web's does not: its own forms. */
  added: Record<string, Names>
  /** What an entry of the web has and this one leaves out. */
  left: Record<string, Names>
  /** Why a name is left out, as the test says it (`those left for a later round`). */
  leftOut: string
}

/**
 * Each entry of the package exports the values of its export list and no other; it has no name that
 * the web's entry lacks but those `added`, and every name of the web's entry but those `left`.
 */
export const describeEntries = ({ modules, own, web, added, left, leftOut }: EntryContract) =>
  describe.each(Object.keys(own))('%s', (entry) => {
    const names = own[entry]
    const wanted = web[entry]
    const extra = added[entry] ?? none
    const absent = left[entry] ?? none

    it('exports the values of the contract, and no other', () => {
      expect(sorted(Object.keys(modules[entry]))).toEqual(sorted(names.values))
    })

    it('has no name that the web entry lacks, but its own forms', () => {
      expect(without(names.values, [...extra.values, ...wanted.values])).toEqual([])
      expect(without(names.types, [...extra.types, ...wanted.types])).toEqual([])
    })

    it(`has every name of the web entry, but ${leftOut}`, () => {
      expect(without(wanted.values, [...absent.values, ...names.values])).toEqual([])
      expect(without(wanted.types, [...absent.types, ...names.types])).toEqual([])
    })
  })
