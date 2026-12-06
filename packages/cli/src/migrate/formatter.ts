// The app's own formatter, run on the files migrate changed once they are written: the step edits
// ranges of the text and adds lines in its own layout, which the app's formatter then lays out as the
// rest of the app is. It is found, not installed: a config file, a dependency or a script of the
// app's folder or of the folders above it, up to the root of its repository.
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { readPackageJson, type PackageJson } from '../detect/detect'
import type { InstallCommand, PackageManager } from '../plan/planInit'

export type FormatterName = 'oxfmt' | 'prettier'

/** The config files of each formatter. */
const CONFIGS: Record<FormatterName, string[]> = {
  oxfmt: ['.oxfmtrc.json', '.oxfmtrc.jsonc'],
  prettier: [
    '.prettierrc',
    ...['json', 'json5', 'yaml', 'yml', 'toml'].map((extension) => `.prettierrc.${extension}`),
    ...['js', 'cjs', 'mjs', 'ts', 'cts', 'mts'].flatMap((extension) => [
      `.prettierrc.${extension}`,
      `prettier.config.${extension}`,
    ]),
  ],
}

const NAMES: FormatterName[] = ['oxfmt', 'prettier']

/** The formatter a folder names: by a config file, then a dependency, then a script that runs it. */
function readFolder(
  folder: string,
  packageJson: PackageJson | undefined,
  fileExists: (path: string) => boolean
): FormatterName | undefined {
  const manifest = packageJson as
    | (PackageJson & { prettier?: unknown; scripts?: Record<string, string> })
    | undefined
  const byConfig = NAMES.find(
    (name) =>
      CONFIGS[name].some((file) => fileExists(join(folder, file))) ||
      (name === 'prettier' && manifest?.prettier !== undefined)
  )
  const byDependency = NAMES.find(
    (name) => manifest?.devDependencies?.[name] ?? manifest?.dependencies?.[name]
  )
  const scripts = Object.values(manifest?.scripts ?? {})
  const byScript = NAMES.find((name) =>
    scripts.some((script) => new RegExp(String.raw`(?:^|[\s&|;])${name}(?:\s|$)`).test(script))
  )
  return byConfig ?? byDependency ?? byScript
}

/** The app's folder and those above it up to the root of its repository; only its own when it is in none. */
function listFolders(root: string, fileExists: (path: string) => boolean): string[] {
  const folders = [root]
  for (let folder = root; !fileExists(join(folder, '.git')); folder = dirname(folder)) {
    if (dirname(folder) === folder) return [root]
    folders.push(dirname(folder))
  }
  return folders
}

/**
 * The app's formatter: the first one its folder names, or a folder above it up to the root of its
 * repository (a workspace keeps the formatter and its config at its root).
 */
export function findFormatter(
  root: string,
  packageJson: PackageJson,
  fileExists: (path: string) => boolean = existsSync
): FormatterName | undefined {
  for (const folder of listFolders(root, fileExists)) {
    const manifest = folder === root ? packageJson : readPackageJson(folder)
    const name = readFolder(folder, manifest, fileExists)
    if (name) return name
  }
  return undefined
}

/**
 * The command that formats `files` with the app's formatter, through its package manager, which
 * runs the formatter the app has and installs nothing: `pnpm exec`, `npm exec --no`, `yarn run`,
 * `bun run`.
 */
export function createFormatCommand(
  { name }: PackageManager,
  formatter: FormatterName,
  files: readonly string[]
): InstallCommand {
  const args = formatter === 'prettier' ? ['--write', '--ignore-unknown', ...files] : [...files]
  if (name === 'npm')
    return { command: 'npm', args: ['exec', '--no', '--', formatter, ...args], env: {} }
  const verb = name === 'pnpm' ? 'exec' : 'run'
  return { command: name, args: [verb, formatter, ...args], env: {} }
}
