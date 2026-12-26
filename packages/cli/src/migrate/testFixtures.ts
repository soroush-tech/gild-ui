// Test helpers for the fixtures of a migration step: an app as its files by path, read from a folder
// and written to one, a fixture app planned through the steps from the version it is on, and the
// checks that the runner moves a copy of it and that a second run changes nothing.
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'
import { expect } from 'vitest'
import { filterAppFiles } from '../detect/ignore'
import { createTestApp, createTestIo } from '../testApp'
import { buildChain, startPackages } from './chain'
import { detectStart } from './detectVersion'
import { runMigrate } from './migrate'
import { planChain, type AppFiles, type StepPlan } from './simulate'
import type { AppVersion, MigrationStep } from './step'
import { STEPS } from './steps'

/** An app's files, by path with `/`. */
export type Tree = Record<string, string>

/** The files under `folder`, at any depth. */
export function readTree(folder: string, prefix = ''): Tree {
  const tree: Tree = {}
  for (const entry of readdirSync(join(folder, prefix), { withFileTypes: true })) {
    const path = posix.join(prefix, entry.name)
    if (entry.isDirectory()) Object.assign(tree, readTree(folder, path))
    else tree[path] = readFileSync(join(folder, path), 'utf8')
  }
  return tree
}

/** Makes `folder` hold the files of `tree` and nothing else. */
export function writeTree(folder: string, tree: Tree): void {
  rmSync(folder, { recursive: true, force: true })
  for (const [path, text] of Object.entries(tree)) {
    mkdirSync(dirname(join(folder, path)), { recursive: true })
    writeFileSync(join(folder, path), text)
  }
}

const mtimesOf = (root: string, tree: Tree) =>
  Object.keys(tree).map((path) => statSync(join(root, path)).mtimeMs)

/**
 * Runs `steps` again over the app at `root`, which they have moved: it says `output` and nothing
 * else, runs nothing, and writes no file, not even the same text.
 */
export async function expectSecondRunChangesNothing(
  root: string,
  steps: readonly MigrationStep[],
  output: string
): Promise<void> {
  const written = readTree(root)
  const mtimes = mtimesOf(root, written)
  const second = createTestIo(root)
  expect(
    await runMigrate({ isConfirmed: true, isDryRun: false, to: undefined }, second.io, steps)
  ).toBe(3)
  expect(second.getOutput()).toBe(output)
  expect(second.commands).toEqual([])
  expect(readTree(root)).toEqual(written)
  expect(mtimesOf(root, written)).toEqual(mtimes)
}

/**
 * A step of the family's lockstep: it starts from any package of the family (`@gild-ui/react` and
 * `family`) at `range`, ends on `@gild-ui/react` at `version`, and is in the registry.
 */
export function expectFamilyStep(
  step: MigrationStep,
  family: readonly string[],
  { range, version }: { range: string; version: string }
): void {
  expect(step.from).toEqual({ package: ['@gild-ui/react', ...family], range })
  expect(startPackages(step)).toContain('@gild-ui/react-hybrid')
  expect(step.to).toEqual({ package: '@gild-ui/react', version })
  expect(STEPS).toContain(step)
}

/** The package manager the fixtures are planned with. */
export const FIXTURE_PM = { name: 'pnpm', isYarnBerry: false } as const

/** The files of `tree` as a step reads them, the files the app ignores left out. */
export const filesOf = (tree: Tree): AppFiles => ({
  readFile: (path) => tree[path],
  listFiles: () =>
    filterAppFiles(
      Object.keys(tree).sort((a, b) => a.localeCompare(b)),
      (path) => tree[path]
    ),
})

/** What a fixture's `reports.json` holds of each report: its step, where it is, and its id. */
export interface FixtureReport {
  step: string
  path: string
  line?: number
  id: string
}

/** A fixture app planned through the steps, as migrate plans it. */
export interface FixtureRun {
  /** The app of `before`. */
  before: Tree
  /** The package and version the app is on. */
  start: AppVersion
  /** The steps the run takes, in order. */
  chain: readonly MigrationStep[]
  plans: StepPlan[]
  /** The app once every plan is applied: what `after` must hold. */
  tree: Tree
  /** What `reports.json` must hold. */
  reports: FixtureReport[]
  /** Where the runner says the run ends: the app's package of the family, else `@gild-ui/react`. */
  end: AppVersion
}

/**
 * Plans the app of `folder/before` through `steps`, from the version it is on to the last of them,
 * and applies every plan: the edits and the files created, and the reports each step leaves.
 */
export function runFixture(folder: string, steps: readonly MigrationStep[]): FixtureRun {
  const before = readTree(join(folder, 'before'))
  const start = detectStart(
    createTestApp(before),
    JSON.parse(before['package.json']),
    steps
  ) as AppVersion
  const { chain } = buildChain(steps, start) as { chain: readonly MigrationStep[] }
  const plans = planChain(chain, filesOf(before), FIXTURE_PM, start)
  const tree = { ...before }
  for (const { plan } of plans) {
    for (const edit of plan.edits) tree[edit.path] = edit.after
    for (const file of plan.creates) tree[file.path] = file.content
  }
  const reports = plans.flatMap(({ step: { id }, reports: items }) =>
    items.map(({ path, line, code }) => ({ step: id, path, line, id: code }))
  )
  const end = {
    package: start.package.startsWith('@gild-ui/') ? start.package : '@gild-ui/react',
    version: chain.at(-1)!.to.version,
  }
  return { before, start, chain, plans, tree, reports, end }
}

/** Writes what `run` made as the fixture's `after` and `reports.json`, to be read in the diff. */
export function writeFixture(
  folder: string,
  { tree, reports }: Pick<FixtureRun, 'tree' | 'reports'>
): void {
  writeTree(join(folder, 'after'), tree)
  writeFileSync(join(folder, 'reports.json'), `${JSON.stringify(reports, null, 2)}\n`)
}

/** The fixture's `after` and `reports.json`, which `run` must make exactly. */
export function expectFixtureMatches(folder: string, { tree, reports }: FixtureRun): void {
  expect(tree).toEqual(readTree(join(folder, 'after')))
  expect(reports).toEqual(JSON.parse(readFileSync(join(folder, 'reports.json'), 'utf8')))
}

/** The ranges the app of `tree` lists `packages` at, in its dependencies and its devDependencies. */
export function rangesOf(tree: Tree, packages: readonly string[]): string[] {
  const { dependencies = {}, devDependencies = {} } = JSON.parse(tree['package.json'])
  return packages.flatMap((pkg) => [dependencies[pkg], devDependencies[pkg]].filter(Boolean))
}

/** Plans `step` again over the app `run` made, as if it were still on `version`: nothing is left to edit. */
export function expectNothingLeftToEdit(
  { tree, end }: FixtureRun,
  step: MigrationStep,
  version: string
): void {
  const [again] = planChain([step], filesOf(tree), FIXTURE_PM, { package: end.package, version })
  expect(again.plan.edits).toEqual([])
}

/**
 * Runs `steps` over a copy of the fixture app through the runner: it moves the app in one run, to the
 * files `run` planned, says where from and to, and a second run changes nothing.
 */
export async function expectRunnerMovesCopy(
  { before, start, chain, tree, reports, end }: FixtureRun,
  steps: readonly MigrationStep[]
): Promise<void> {
  const root = createTestApp(before)
  const first = createTestIo(root)
  expect(
    await runMigrate({ isConfirmed: true, isDryRun: false, to: undefined }, first.io, steps)
  ).toBe(reports.length > 0 ? 2 : 0)
  const count = chain.length === 1 ? '1 step' : `${chain.length} steps`
  const to = `${end.package} ${end.version}`
  expect(first.getOutput()).toContain(
    `from ${start.package} ${start.version} to ${to} in ${count}:`
  )
  expect(readTree(root)).toMatchObject(tree)
  await expectSecondRunChangesNothing(root, steps, `Already on ${to}: migrate has nothing to do.\n`)
}
