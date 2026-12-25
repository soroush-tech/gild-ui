import type { AppVersion, MigrationStep } from './step'
import {
  compareVersions,
  isVersion,
  matchesRange,
  readRangeMinimum,
  toAppRange,
  toDeclaredRange,
} from './versions'

/** The steps to run, in order; or why there are none, with the exit code that goes with it. */
export type ChainResult = { chain: MigrationStep[] } | { message: string; code: number }

/** The packages a step starts from: its one package, or its family. */
export const startPackages = ({ from }: MigrationStep): readonly string[] =>
  typeof from.package === 'string' ? [from.package] : from.package

/** Whether `step` moves its packages in place: it ends on a package it starts from. */
const isInPlace = (step: MigrationStep) => startPackages(step).includes(step.to.package)

/**
 * The package and version an app on `current` is on after `step`: its own package at the step's
 * version when the step moves a family in place and the app is on one of it (an app of only
 * `@gild-ui/vue` stays on it), else the step's `to`.
 */
export function endOf(step: MigrationStep, current: { package: string }): AppVersion {
  const stays = isInPlace(step) && startPackages(step).includes(current.package)
  return { package: stays ? current.package : step.to.package, version: step.to.version }
}

/** The steps by the version they end on, the earliest first. */
export const orderSteps = (steps: readonly MigrationStep[]): MigrationStep[] =>
  [...steps].sort((a, b) => compareVersions(a.to.version, b.to.version))

/** The release a version is of: `0.3.0` for `0.3.0-alpha.1`, and for `0.3.0`. */
const releaseOf = (version: string) => version.split('-')[0]

/**
 * The target with no `--to`: this command line's own version when it is a prerelease of the latest
 * step's (`0.4.0-alpha.4` of `0.4.0`), else `undefined` - the latest step's version. The command line
 * is released with the family, at its version and on its channel, so a prerelease of it names the
 * family's version on that channel, which is on npm; the release it leads to is not until it ships.
 */
export function defaultTarget(
  steps: readonly MigrationStep[],
  ownVersion: string | undefined
): string | undefined {
  if (ownVersion === undefined || !isVersion(ownVersion) || !ownVersion.includes('-')) {
    return undefined
  }
  return releaseOf(ownVersion) === orderSteps(steps).at(-1)!.to.version ? ownVersion : undefined
}

/**
 * Whether `step` is on the way to `target`: it ends on it or before it, or `target` is a prerelease
 * of its version (`0.3.0-alpha.1` of `0.3.0`), which holds its changes already.
 */
const leadsTo = (step: MigrationStep, target: string) =>
  compareVersions(step.to.version, target) <= 0 || releaseOf(target) === step.to.version

/** The last step on the way to `target`, the one the chain ends with; none when every step ends after it. */
const lastStepTo = (steps: readonly MigrationStep[], target: string) =>
  orderSteps(steps).findLast((step) => leadsTo(step, target))

/**
 * `step`, ending on `version`: a later version, or a prerelease of its own. What it adds or updates
 * of its scope at its own version (a family released together) follows, in the range style it was
 * written in, and a prerelease exactly, as `^0.1.0` admits none.
 */
function endOnTarget(step: MigrationStep, version: string): MigrationStep {
  const scope = `${step.to.package.split('/')[0]}/`
  return {
    ...step,
    to: { ...step.to, version },
    plan: (app) =>
      step
        .plan(app)
        .map((change) =>
          change.kind === 'dependency' &&
          change.action !== 'remove' &&
          readRangeMinimum(change.range) === step.to.version &&
          change.name.startsWith(scope)
            ? { ...change, range: toAppRange(version, change.range) }
            : change
        ),
  }
}

/**
 * The steps, with a `--to` taken in: the last step on the way to `target` (one that ends on it or
 * before it, or whose version `target` is a prerelease of) ends on `target` itself, so the family's
 * ranges are set to it. `--to 0.2.1` runs the steps up to 0.2.0's and sets `0.2.1`; `--to
 * 0.3.0-alpha.1` runs 0.3.0's, as the alpha holds its changes, and sets the prerelease exactly. No
 * target, one a step ends on, or one before every step leaves the steps as they are.
 */
export function targetSteps(steps: readonly MigrationStep[], target?: string): MigrationStep[] {
  if (target === undefined || !isVersion(target)) return [...steps]
  const last = lastStepTo(steps, target)
  if (!last || last.to.version === target) return [...steps]
  return steps.map((step) => (step === last ? endOnTarget(step, target) : step))
}

/**
 * The steps that take an app from `from` to `target` (the latest step's version when not given):
 * every step on the way, the last one ending on the target (`targetSteps`), from the app's package
 * and version, the step whose `from` matches, then from where that step ends, until the target.
 * Returns the steps in order, or why there are none: the app is already there, or has taken every
 * step on the way (code 0), or the target is not a version, before every step or before the app,
 * or no step starts from where the app is (code 1).
 */
export function buildChain(
  steps: readonly MigrationStep[],
  from: AppVersion,
  target?: string
): ChainResult {
  if (target !== undefined && !isVersion(target)) {
    return {
      message: `migrate cannot read the version ${target}: give one exact version, as 0.3.0 or 0.3.0-alpha.1.`,
      code: 1,
    }
  }
  const goal = target ?? orderSteps(steps).at(-1)!.to.version
  const last = lastStepTo(steps, goal)
  if (!last) return { message: describeBeforeEveryStep(steps, goal), code: 1 }
  // The app is on the goal's package, or on one of the family the goal's step moves in place.
  const isOnGoal = (name: string) => endOf(last, { package: name }).package === name
  const isThere = (current: AppVersion) =>
    isOnGoal(current.package) && compareVersions(current.version, goal) >= 0
  if (target !== undefined && isOnGoal(from.package) && compareVersions(from.version, goal) > 0) {
    return {
      message: `migrate moves an app forward only: it is on ${from.package} ${from.version}, past ${goal}.`,
      code: 1,
    }
  }
  const taken = !isThere(from) && isOnGoal(from.package) && describeTaken(from, last, goal)
  if (taken) return { message: taken, code: 0 }
  return walkChain(orderSteps(targetSteps(steps, goal)), from, goal, isThere)
}

/** Why no chain reaches `goal`: it is before the version of every step. */
function describeBeforeEveryStep(steps: readonly MigrationStep[], goal: string): string {
  const versions = orderSteps(steps)
    .map((step) => step.to.version)
    .join(', ')
  return `migrate cannot move an app to ${goal}: it is before the first version migrate moves to. Versions it moves to: ${versions}.`
}

/**
 * Why an app on the goal's package has nothing to do, or `undefined` when it has: it is on the
 * version of the last step on the way, past it, or on a prerelease of it, so the steps have run, and
 * only the ranges move.
 */
function describeTaken(from: AppVersion, last: MigrationStep, goal: string): string | undefined {
  const isPrerelease = from.version.includes('-') && releaseOf(from.version) === last.to.version
  if (!isPrerelease && compareVersions(from.version, last.to.version) < 0) return undefined
  const where = isPrerelease
    ? `a prerelease of ${last.to.version}`
    : `which has taken every step on the way to ${goal}`
  return `Already on ${from.package} ${from.version}, ${where}: migrate has nothing to do. Set ${from.package}, and the packages released with it, to ${toDeclaredRange(goal)} and install.`
}

/**
 * The steps from where the app is, each the first of `ordered` that starts from where the last one
 * ends, until the app is there; or why there are none.
 */
function walkChain(
  ordered: readonly MigrationStep[],
  from: AppVersion,
  goal: string,
  isThere: (current: AppVersion) => boolean
): ChainResult {
  let current: AppVersion = from
  const chain: MigrationStep[] = []
  while (!isThere(current)) {
    const { package: name, version } = current
    const next = ordered.find(
      (step) =>
        !chain.includes(step) &&
        startPackages(step).includes(name) &&
        matchesRange(version, step.from.range) &&
        compareVersions(step.to.version, goal) <= 0
    )
    if (!next) {
      return { message: describeNoStep(ordered, current, chain.length > 0, goal), code: 1 }
    }
    chain.push(next)
    current = endOf(next, current)
  }
  if (chain.length === 0) {
    return {
      message: `Already on ${from.package} ${from.version}: migrate has nothing to do.`,
      code: 0,
    }
  }
  return { chain }
}

function describeNoStep(
  ordered: readonly MigrationStep[],
  { package: name, version }: { package: string; version: string },
  isMidChain: boolean,
  goal: string
): string {
  if (isMidChain) {
    return `migrate cannot reach ${goal}: no step moves on from ${name} ${version}.`
  }
  const starts = ordered
    .flatMap((step) => startPackages(step).map((start) => `${start} ${step.from.range}`))
    .join(', ')
  return `migrate has no step for ${name} ${version}. It moves apps on: ${starts}. Move the app to one of those by hand first, then run migrate again.`
}
