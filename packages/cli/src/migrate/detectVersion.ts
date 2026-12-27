import { join } from 'node:path'
import {
  detectPackageManager,
  findInstalledVersion,
  getDependency,
  listAppFiles,
  readText,
  type PackageJson,
} from '../detect/detect'
import { orderSteps, startPackages } from './chain'
import type { AppFiles } from './simulate'
import type { AppVersion, MigrationStep } from './step'
import { compareVersions, matchesRange, readRangeMinimum } from './versions'

/** The line of releases a version is on: its major, or below 1.0 its minor (`0.3` of `0.3.2`). */
const lineOf = (version: string) => {
  const [major, minor] = version.split('.')
  return major === '0' ? `0.${minor}` : major
}

/**
 * Why the version installed in node_modules is not the one package.json asks for: it is on a later line
 * of releases than the range (`0.4.0-alpha.2` for `^0.3.0`), as after package.json and the lockfile were
 * put back and nothing was installed. `undefined` when it agrees, is behind (the app was moved and not
 * installed yet: package.json's range is the app's), or one of the two names no version.
 */
function findInstallMismatch(
  root: string,
  packageJson: PackageJson,
  name: string
): string | undefined {
  const range = getDependency(packageJson, name)
  const declared = range === undefined ? undefined : readRangeMinimum(range)
  const installed = findInstalledVersion(root, name)
  if (declared === undefined || installed === undefined) return undefined
  if (compareVersions(installed, declared) <= 0 || lineOf(installed) === lineOf(declared)) {
    return undefined
  }
  const install = `${detectPackageManager(root, packageJson).name} install`
  return `package.json asks for ${name} ${range}, but node_modules holds ${installed}: migrate moves the app from what package.json says, and the install is not that. Run your install (${install}) first, then run migrate again.`
}

/**
 * The package the app is on, of `packages` (the newest first), and its version: package.json's, the
 * lowest its range allows, or the one installed in node_modules when that is on the same line of
 * releases and later (`1.4.0` for `^1.2.0`) or the range names no version. An install that is behind
 * package.json means the app was moved and not installed yet: the range is the app's. A string says
 * why there is none, or that node_modules holds a later line than package.json asks for: the user
 * installs first.
 */
export function detectAppVersion(
  root: string,
  packageJson: PackageJson,
  packages: readonly string[]
): AppVersion | string {
  const name = packages.find((candidate) => getDependency(packageJson, candidate) !== undefined)
  if (name === undefined) {
    return `migrate found none of ${packages.join(', ')} in package.json. Run it in the folder of the app to move.`
  }
  const range = getDependency(packageJson, name)!
  const declared = readRangeMinimum(range)
  const installed = findInstalledVersion(root, name)
  if (installed === undefined && declared === undefined) {
    return `migrate cannot tell which version of ${name} this app is on: package.json says "${range}". Install it, or give it a version, and run migrate again.`
  }
  if (installed === undefined) {
    const note = `${name} is not installed here, so its version is the lowest ${range} allows.`
    return { package: name, version: declared!, note }
  }
  const mismatch = findInstallMismatch(root, packageJson, name)
  if (mismatch !== undefined) return mismatch
  const isBehind = declared !== undefined && compareVersions(installed, declared) < 0
  return { package: name, version: isBehind ? declared : installed }
}

/** The app's own files in `root`, as the steps read them: none of build output or that git ignores. */
export const readAppFiles = (root: string): AppFiles => ({
  readFile: (path) => readText(join(root, path)),
  listFiles: () => listAppFiles(root),
})

/** The packages the steps start from or end on, the newest first. */
export function listPackages(steps: readonly MigrationStep[]): string[] {
  const names = orderSteps(steps)
    .reverse()
    .flatMap((step) => [step.to.package, ...startPackages(step)])
  return [...new Set(names)]
}

/**
 * Where the migration starts: the oldest step that starts from the app, so an app on several
 * versions at once (`@soroush.tech/design-system` 2.x and `@gild-ui/vue` 0.1) takes every step
 * from there. Steps are tried by the version they end on, the earliest first, and a step's packages
 * in its own order; a step starts from the app when the app lists one of them at a version in its
 * range, unless the app lists the package the step ends on at the step's version or later and the
 * step's `isPending` does not say otherwise from the app's files: it took that step, which kept a
 * package it moves away from (a file still reads one of its files by path). With no such step, the
 * package of `listPackages` the app lists, the newest first: it is on the target, or the message
 * says which version no step starts from.
 */
export function detectStart(
  root: string,
  packageJson: PackageJson,
  steps: readonly MigrationStep[]
): AppVersion | string {
  // An install that does not hold what package.json asks for stops it first: no step is chosen by it.
  for (const name of listPackages(steps)) {
    const mismatch = findInstallMismatch(root, packageJson, name)
    if (mismatch !== undefined) return mismatch
  }
  const versionOf = (name: string) => {
    const found = detectAppVersion(root, packageJson, [name])
    return typeof found === 'string' ? undefined : found
  }
  const files = readAppFiles(root)
  for (const step of orderSteps(steps)) {
    const end = versionOf(step.to.package)
    const isTaken =
      end !== undefined &&
      compareVersions(end.version, step.to.version) >= 0 &&
      !step.isPending?.(files)
    if (isTaken) continue
    for (const name of startPackages(step)) {
      const start = versionOf(name)
      if (start && matchesRange(start.version, step.from.range)) return start
    }
  }
  return detectAppVersion(root, packageJson, listPackages(steps))
}
