import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

/**
 * The logic of `pnpm placeholder <name>` (`scripts/placeholder.mjs`). A new package's first version on
 * npm becomes `latest`, and npm sets up a trusted publisher only for a package that exists, so the
 * release workflow cannot publish a new name until a `0.0.0` holds it. This prepares that `0.0.0` in a
 * temporary folder and gives the command that publishes it; with a one-time code (`--otp`) the script
 * runs that command itself. Nothing in this file publishes: the script does, with `publishArgs`.
 */

const NAME = /^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/
const REPOSITORY = 'git+https://github.com/soroush-tech/gild-ui.git'

const OTP = /^\d{6}$/

export const USAGE = 'Usage: pnpm placeholder <name> [--otp <code>]'

/** Whether `name` is a package name npm accepts: lowercase, with an optional `@scope/`. */
export const isValidName = (name: string): boolean => name.length <= 214 && NAME.test(name)

/** What the command line asks for: the name, and the one-time code when the script is to publish. */
export interface PlaceholderArgs {
  name: string
  otp?: string
}

/** The value of `--otp`, as `--otp <code>` or `--otp=<code>`, and the arguments that are left. */
const takeOtp = (args: readonly string[]): { otp?: string; rest: string[] } | { error: string } => {
  const rest: string[] = []
  let otp: string | undefined
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index]
    if (arg !== '--otp' && !arg.startsWith('--otp=')) {
      rest.push(arg)
      continue
    }
    if (otp !== undefined) return { error: USAGE }
    if (arg === '--otp') {
      index += 1
      otp = args[index] ?? ''
    } else {
      otp = arg.slice('--otp='.length)
    }
  }
  return { otp, rest }
}

/** Reads the command line: one package name and an optional one-time code, or why they cannot be used. */
export const parseArgs = (args: readonly string[]): PlaceholderArgs | { error: string } => {
  const taken = takeOtp(args)
  if ('error' in taken) return taken
  const { otp, rest } = taken
  if (rest.length !== 1 || rest[0].startsWith('-')) return { error: USAGE }
  const [name] = rest
  if (!isValidName(name)) return { error: `"${name}" is not a valid package name.` }
  if (otp === undefined) return { name }
  return OTP.test(otp)
    ? { name, otp }
    : { error: `"${otp}" is not a one-time code: it is 6 digits.` }
}

/** The arguments of `npm` that publish the folder `dir` with the one-time code `otp`. */
export const publishArgs = (dir: string, otp: string): string[] => [
  'publish',
  dir,
  '--access',
  'public',
  '--otp',
  otp,
]

/**
 * The npm of the Node.js at `execPath` (the one that runs the script), found next to it and never
 * through PATH: `node_modules/npm` beside node.exe on Windows, `../lib/node_modules/npm` elsewhere.
 * The path of its `npm-cli.js`, or `undefined` when neither place holds it (`exists` checks a path).
 */
export const findNpmCli = (
  execPath: string,
  exists: (path: string) => boolean
): string | undefined => {
  const nodeDir = dirname(execPath)
  return [
    join(nodeDir, 'node_modules', 'npm', 'bin', 'npm-cli.js'),
    join(nodeDir, '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
  ].find((path) => exists(path))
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

/** The step after the publish: the trusted publisher the release workflow needs. */
const trustedPublisherStep = (name: string): string[] => [
  `Then, on npmjs.com, set up the trusted publisher of ${name} (organization soroush-tech, repository`,
  'gild-ui, workflow cd-packages.yml, environment cd-packages), so the release workflow can publish its',
  'first alpha.',
]

/** What the script prints once it published `name` itself: the step that comes after it. */
export const publishedSteps = (name: string): string[] => [
  `Published ${name}@0.0.0, and removed its folder.`,
  '',
  ...trustedPublisherStep(name),
]

/** What the script prints once the folder is written: the command to run, and what comes after it. */
export const nextSteps = (name: string, dir: string): string[] => [
  `The placeholder of ${name}@0.0.0 is in ${dir}`,
  '',
  'Publish it (npm asks for your one-time code):',
  '',
  `  npm publish "${dir}" --access public`,
  '',
  ...trustedPublisherStep(name),
  'Remove the folder once it is published.',
]
