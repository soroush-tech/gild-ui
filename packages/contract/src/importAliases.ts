import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The text of a JSON file that may hold comments, as JSON: its comments out, its strings kept. */
export const withoutComments = (text: string): string =>
  text.replaceAll(
    /("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,
    (_, string?: string) => string ?? ''
  )

/** A target of a package.json's `imports`: a path, a list of them, one per condition, or none (`null`). */
export type ImportTarget = string | null | ImportTarget[] | { [condition: string]: ImportTarget }

/** The `paths` of a tsconfig.json, or none when it has no `compilerOptions.paths`. */
export const pathsOf = (tsconfig: string): Record<string, string[]> => {
  const { compilerOptions } = JSON.parse(withoutComments(tsconfig)) as {
    compilerOptions?: { paths?: Record<string, string[]> }
  }
  return compilerOptions?.paths ?? {}
}

/** A `paths` target as an `imports` target, which starts with `./`: `../react/src/*` -> `./../react/src/*`. */
const asImportTarget = (target: string): string =>
  target.startsWith('./') ? target : `./${target}`

/**
 * The `imports` entry of a `paths` alias. An exact name maps to its file. A pattern maps to the form of
 * `#src/*` (the `imports` skill): `types` for tsc, which adds no extension to an `imports` target, and
 * `default` for the bundlers, which take only the first target of a list and add the extension
 * themselves.
 */
export const importsEntry = (key: string, targets: readonly string[]): ImportTarget => {
  const paths = targets.map(asImportTarget)
  if (!key.endsWith('*')) return paths[0]
  return {
    types: paths.flatMap((path) =>
      ['.ts', '.tsx', '/index.ts', '/index.tsx'].map((suffix) => `${path}${suffix}`)
    ),
    default: paths[0],
  }
}

/**
 * `imports` with every `#...` alias of `paths` in it, as `importsEntry` writes it. Vite answers a `#...`
 * from the `imports` of the nearest package.json before tsconfig.json `paths`, and fails when that
 * package has `imports` without the name, so a package with `imports` needs its `paths` aliases there
 * too. The package's own entries (`#src/*`, `#root/*`) stay as they are, and so does an alias taken
 * out of `paths`: take it out of `imports` by hand.
 */
export const withPathAliases = (
  imports: Record<string, ImportTarget>,
  paths: Record<string, string[]>
): Record<string, ImportTarget> => {
  const aliases = Object.entries(paths).filter(([key]) => key.startsWith('#'))
  const result = { ...imports }
  for (const [key, targets] of aliases) result[key] = importsEntry(key, targets)
  return result
}

/** A package.json the generator rewrites: its path, its text and the text it should have. */
export interface ImportAliasChange {
  file: string
  before: string
  after: string
}

/**
 * The package.json files under `root`'s `packages/` and `apps/` whose `imports` lack, or misstate, an
 * alias of the `paths` of the tsconfig.json beside them. A package without `imports` is left alone:
 * Vite falls through to `paths` for it.
 */
export const importAliasChanges = (root: string): ImportAliasChange[] =>
  ['packages', 'apps']
    .filter((folder) => existsSync(join(root, folder)))
    .flatMap((folder) =>
      readdirSync(join(root, folder), { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => join(root, folder, entry.name))
    )
    .filter(
      (dir) => existsSync(join(dir, 'package.json')) && existsSync(join(dir, 'tsconfig.json'))
    )
    .flatMap((dir) => {
      const file = join(dir, 'package.json')
      const before = readFileSync(file, 'utf8')
      const manifest = JSON.parse(before) as { imports?: Record<string, ImportTarget> }
      if (manifest.imports === undefined) return []
      const paths = pathsOf(readFileSync(join(dir, 'tsconfig.json'), 'utf8'))
      const imports = withPathAliases(manifest.imports, paths)
      const after = `${JSON.stringify({ ...manifest, imports }, null, 2)}\n`
      return after === before ? [] : [{ file, before, after }]
    })
