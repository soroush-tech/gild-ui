import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/**
 * The logic of `pnpm placeholder <name>` (`scripts/placeholder.mjs`). A new package's first version on
 * npm becomes `latest`, and npm sets up a trusted publisher only for a package that exists, so the
 * release workflow cannot publish a new name until a `0.0.0` holds it. This prepares that `0.0.0` in a
 * temporary folder and gives the command that publishes it, for the owner to run: nothing here
 * publishes.
 */

const NAME = /^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/
const REPOSITORY = 'git+https://github.com/soroush-tech/gild-ui.git'

export const USAGE = 'Usage: pnpm placeholder <name>'

/** Whether `name` is a package name npm accepts: lowercase, with an optional `@scope/`. */
export const isValidName = (name: string): boolean => name.length <= 214 && NAME.test(name)

/** Reads the command line: one package name, or why it cannot be used. */
export const parseArgs = (args: readonly string[]): { name: string } | { error: string } => {
  if (args.length !== 1) return { error: USAGE }
  const [name] = args
  return isValidName(name) ? { name } : { error: `"${name}" is not a valid package name.` }
}

/** The files of the placeholder of `name`, by file name: its manifest, its README and the license. */
export const placeholderFiles = (name: string, license: string): Record<string, string> => {
  const manifest = {
    name,
    version: '0.0.0',
    description: 'Reserved for Gild UI. The first release is on its way.',
    license: 'MIT',
    repository: { type: 'git', url: REPOSITORY },
    homepage: 'https://gild-ui.soroush.design/',
    publishConfig: { access: 'public' },
  }
  return {
    'package.json': `${JSON.stringify(manifest, null, 2)}\n`,
    'README.md': `# ${name}\n\nThis name is reserved for Gild UI (https://gild-ui.soroush.design/). The \`0.0.0\` version holds it until the first release, and has no code: install a later version.\n`,
    LICENSE: license,
  }
}

/** Writes the placeholder of `name` into a new temporary folder, and returns the folder. */
export const writePlaceholder = (name: string, license: string): string => {
  const dir = mkdtempSync(join(tmpdir(), 'gild-ui-placeholder-'))
  for (const [file, text] of Object.entries(placeholderFiles(name, license))) {
    writeFileSync(join(dir, file), text)
  }
  return dir
}

/** What the script prints once the folder is written: the command to run, and what comes after it. */
export const nextSteps = (name: string, dir: string): string[] => [
  `The placeholder of ${name}@0.0.0 is in ${dir}`,
  '',
  'Publish it (npm asks for your one-time code):',
  '',
  `  npm publish "${dir}" --access public`,
  '',
  `Then, on npmjs.com, set up the trusted publisher of ${name} (organization soroush-tech, repository`,
  'gild-ui, workflow cd-packages.yml, environment cd-packages), so the release workflow can publish its',
  'first alpha. Remove the folder once it is published.',
]
