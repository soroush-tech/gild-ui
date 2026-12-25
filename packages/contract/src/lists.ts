import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { exportsOf } from './exportsOf'
import type { ExportList } from './exportsOf'

/** `exports/<package>.json`: every entry point of a package and the exact names it exports. */
export interface ListFile {
  package: string
  entries: Record<string, ExportList>
}

/** The files under `dir`, at any depth, by their path from `dir` with `/`. */
const filesOf = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)).split(sep).join('/'))

/**
 * What the `*` of a pattern entry stands for: each source file its workspace target (`./src/*.ts`)
 * matches, as the workspace resolves it.
 */
const starsOf = (packageDir: string, target: string): string[] => {
  const [before, after] = target.replace(/^\.\//, '').split('*')
  return filesOf(packageDir)
    .filter((file) => file.startsWith(before) && file.endsWith(after))
    .map((file) => file.slice(before.length, file.length - after.length))
}

/**
 * The declaration file of each entry point a package publishes, from its `publishConfig.exports`. A
 * pattern entry (`./*`) stands for each module its workspace target in `exports` matches. A pattern
 * with no workspace target is another path to the entries beside it, whose declarations are its own
 * (`./native/*` of `@gild-ui/react-core`, the phone's build of each entry with no condition): it adds
 * no entry point, and its names are read through theirs.
 */
export const publishedDeclarations = (packageDir: string): Record<string, string> => {
  const manifest = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8')) as {
    exports: Record<string, string | undefined>
    publishConfig: { exports: Record<string, { import: { types: string } }> }
  }
  return Object.fromEntries(
    Object.entries(manifest.publishConfig.exports).flatMap(([entry, target]) => {
      if (!entry.includes('*')) return [[entry, join(packageDir, target.import.types)]]
      const workspace = manifest.exports[entry]
      return workspace === undefined
        ? []
        : starsOf(packageDir, workspace).map((star) => [
            entry.replace('*', star),
            join(packageDir, target.import.types.replace('*', star)),
          ])
    })
  )
}

const missingFrom = (wanted: string[], found: string[]) => wanted.filter((n) => !found.includes(n))

/** What differs between the contract's list and the built package, one readable line each; empty when they match. */
export const diffLists = (
  expected: Record<string, ExportList>,
  built: Record<string, ExportList | undefined>
): string[] => {
  const problems: string[] = []
  for (const [entry, want] of Object.entries(expected)) {
    const have = built[entry]
    if (!have) {
      problems.push(`${entry}: entry point is not built`)
      continue
    }
    for (const kind of ['values', 'types'] as const) {
      const absent = missingFrom(want[kind], have[kind])
      const extra = missingFrom(have[kind], want[kind])
      if (absent.length) problems.push(`${entry}: ${kind} missing: ${absent.join(', ')}`)
      if (extra.length) problems.push(`${entry}: ${kind} not in the contract: ${extra.join(', ')}`)
    }
  }
  for (const entry of Object.keys(built)) {
    if (!(entry in expected)) problems.push(`${entry}: entry point is not in the contract`)
  }
  return problems
}

/** Compares the list `exports/<name>.json` with the declarations built in `packageDir`. */
export const checkList = (listFile: string, packageDir: string): string[] => {
  const list = JSON.parse(readFileSync(listFile, 'utf8')) as ListFile
  const declarations = Object.entries(publishedDeclarations(packageDir)).filter(([, file]) =>
    existsSync(file)
  )
  const lists = exportsOf(declarations.map(([, file]) => file))
  const built = Object.fromEntries(declarations.map(([entry, file]) => [entry, lists[file]]))
  return diffLists(list.entries, built)
}
