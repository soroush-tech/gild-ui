// What `get_migration` answers: the guides of the steps of `migrate` that move an app from one
// version to another, in the order the command line runs them, and the command that runs them.
// Which steps a run takes follows the command line's own rules (`packages/cli/docs/command-line.md`):
// every step that ends after the version the app is on, up to the target; a prerelease of a step's
// version takes that step, since its changes are in the prerelease.
import type { MigrationGuide } from './types'
import { compareVersions, matchesRange, normalizeVersion, releaseOf } from './versions'

/** The steps a run takes, or why none can be given. */
export type MigrationPlan =
  | { kind: 'steps'; from: string; to: string; steps: MigrationGuide[] }
  | { kind: 'error'; message: string }

/** The command that moves an app to `to`, run in its folder. */
export const migrateCommand = (to: string): string => `npx @gild-ui/cli migrate --to ${to}`

const error = (message: string): MigrationPlan => ({ kind: 'error', message })

/**
 * The steps from `fromText` to `toText` (`latest` when omitted), out of `guides`, ordered by the
 * version each ends on. `latest` is the newest version of Gild UI the server knows.
 */
export const planMigration = (
  guides: readonly MigrationGuide[],
  latest: string,
  fromText: string,
  toText?: string
): MigrationPlan => {
  const from = normalizeVersion(fromText)
  if (from === undefined) {
    return error(`"${fromText}" is not a version. Give one as 0.3.0, 0.3 or 2.x.`)
  }
  const to = toText === undefined ? latest : normalizeVersion(toText)
  if (to === undefined) {
    return error(`"${toText}" is not a version. Give one as 0.4.0, or omit it for ${latest}.`)
  }
  const [first] = guides
  if (!first) return error('This server carries no guide of a step of migrate.')
  if (compareVersions(releaseOf(to), first.version) < 0) {
    return error(
      `Unknown target ${to}: the first step of migrate ends on ${first.version}, so a target is ${first.version} or later.`
    )
  }
  if (compareVersions(releaseOf(to), releaseOf(latest)) > 0) {
    return error(
      `Unknown target ${to}: the latest version of Gild UI this server knows is ${latest}. A later release may have steps it does not know: run \`npx @gild-ui/cli@latest migrate --dry-run\` to see them.`
    )
  }

  // A version of Gild UI from the first step's on is one an app is on; before it, the version is of
  // the package the first step starts from (`2.x` of `@soroush.tech/design-system`).
  const isGildVersion =
    compareVersions(from, first.version) >= 0 && compareVersions(from, latest) <= 0
  let start = 0
  if (isGildVersion) {
    if (compareVersions(from, to) > 0) {
      return error(
        `${from} is not before ${to}: migrate moves an app forward only. Give the version the app is on as \`from\`, and a later one as \`to\`.`
      )
    }
    start = guides.findIndex((guide) => compareVersions(guide.version, from) > 0)
  } else if (!matchesRange(from, first.from)) {
    return error(
      `No step of migrate starts from ${from}. Give a version of Gild UI from ${first.version} to ${latest}, or ${first.from} for the first step, \`${first.id}\`: ${first.summary}`
    )
  }

  const steps = guides
    .slice(start === -1 ? guides.length : start)
    .filter((guide) => compareVersions(guide.version, releaseOf(to)) <= 0)
  return { kind: 'steps', from, to, steps }
}

/** The answer of `get_migration`: the command, the steps in order, then each step's guide. */
export const renderMigration = (plan: MigrationPlan): string => {
  if (plan.kind === 'error') return plan.message
  const { from, to, steps } = plan
  if (!steps.length) {
    return [
      `Nothing to migrate from ${from} to ${to}: no step of migrate is between them, so the app's code needs no change.`,
      `Set the ranges of the Gild UI packages the app lists to ^${to}; \`${migrateCommand(to)}\` says the same.`,
    ].join('\n')
  }
  const stepsText =
    steps.length === 1
      ? 'this step'
      : `these ${steps.length} steps, in order, each on the app as the one before it left it`
  return [
    `# Migrate from ${from} to ${to}`,
    '',
    "Run it in the app's folder (`--dry-run` shows the plan and writes nothing):",
    '',
    '```sh',
    migrateCommand(to),
    '```',
    '',
    `It takes ${stepsText}:`,
    '',
    ...steps.map((step, index) => `${index + 1}. \`${step.id}\` - ${step.summary}`),
    '',
    'Then it lists what only a person can decide, each with its file and line. What each step does:',
    '',
    ...steps.flatMap((step) => [`## ${step.title}`, '', step.body.trim(), '']),
    `What to check once the app runs: ${steps[0].url}`,
    '',
  ].join('\n')
}
