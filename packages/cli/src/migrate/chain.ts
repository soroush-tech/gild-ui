import type { AppVersion, MigrationStep } from './step'
import { compareVersions, matchesRange, toDeclaredRange } from './versions'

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

/** `step`, ending on `version`, a prerelease of its own: what it adds of its scope at its version follows. */
function endOnPrerelease(step: MigrationStep, version: string): MigrationStep {
  const ownRange = toDeclaredRange(step.to.version)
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
          change.range === ownRange &&
          change.name.startsWith(scope)
            ? { ...change, range: version }
            : change
        ),
  }
}

/**
 * The steps, with a `--to` taken in: a prerelease of the version a step ends on (`0.1.0-alpha.4` of
 * `0.1.0`) makes that step end on it, and the packages of its scope it adds at its own version
 * (`^0.1.0`: a family released together) take the prerelease exactly, as `^0.1.0` admits no
 * prerelease. Any other `target` leaves the steps as they are.
 */
export function targetSteps(steps: readonly MigrationStep[], target?: string): MigrationStep[] {
  const release = target?.split('-')[0]
  if (target === undefined || release === target) return [...steps]
  return steps.map((step) => (step.to.version === release ? endOnPrerelease(step, target) : step))
}

/**
 * The steps that take an app from `from` to `target` (the latest step's version when not given):
 * from the app's package and version, the step whose `from` matches, then from where that step
 * ends, until the target. Returns the steps in order, or why there are none: the app is already
 * there (code 0), or no step starts from where it is, or none ends at the target (code 1).
 */
export function buildChain(
  steps: readonly MigrationStep[],
  from: AppVersion,
  target?: string
): ChainResult {
  const ordered = orderSteps(steps)
  const goal = target ?? ordered.at(-1)!.to.version
  const goalStep = ordered.find((step) => step.to.version === goal)
  if (!goalStep) {
    const versions = ordered.map((step) => step.to.version).join(', ')
    return {
      message: `migrate has no step that ends at ${goal}. Versions it moves to: ${versions}.`,
      code: 1,
    }
  }
  // The app is on the goal's package, or on one of the family the goal's step moves in place.
  const isOnGoal = (name: string) => endOf(goalStep, { package: name }).package === name
  const isThere = (current: { package: string; version: string }) =>
    isOnGoal(current.package) && compareVersions(current.version, goal) >= 0
  const release = goal.split('-')[0]
  if (!isThere(from) && isOnGoal(from.package) && from.version.split('-')[0] === release) {
    // A prerelease of the target: the step that ends there has run, and only the range moves.
    return {
      message: `Already on ${from.package} ${from.version}, a prerelease of ${release}: migrate has nothing to do. Set ${from.package}, and the packages released with it, to ${toDeclaredRange(goal)} and install.`,
      code: 0,
    }
  }
  let current: { package: string; version: string } = from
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
