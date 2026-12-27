// Turns the packages of one cd-packages run into the versions it publishes, in the CI checkout only
// (nothing is committed). Prints `PKGS=<dirs>` for $GITHUB_ENV, dependencies first.
//
//   node scripts/prerelease-versions.mjs <alpha|rc|stable> <dir>...
//
// A package.json holds the target version (`2.0.0`); this script never asks anyone to edit it.
// - In every channel, a package whose version (the target) is already on npm is dropped from the
//   run with a notice - never a failure, whatever the dispatch. With nothing left, `PKGS=` is empty.
// - stable: versions stay as they are; only the order changes, and every workspace dependency
//   outside the run must already have its version on npm.
// - alpha / rc: each package becomes `<target>-<channel>.N`, N one above the highest already on
//   npm for that target and channel (0 when there is none).
// - The packages of the root package.json's `lockstep` list publish together: a run holding some
//   of them but not all fails (cd-packages.yml names the whole set for any one of them), unless
//   each missing one was dropped because it is already on npm.
// - A workspace dependency outside the run is pointed at its newest `<target>-<channel>.N` on npm,
//   so `workspace:^` publishes a range that resolves; with none there, the run stops: publish the
//   dependency first. A dependency whose target is already released keeps it.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { lockstepRunProblem, splitReleased } from '../packages/contract/src/lockstep.ts'

const CHANNELS = ['alpha', 'rc', 'stable']
const REGISTRY = 'https://registry.npmjs.org'
const args = process.argv.slice(2)
const channel = args.shift()

const fail = (message) => {
  console.error(`::error::${message}`)
  process.exit(1)
}

if (!CHANNELS.includes(channel))
  fail(`Unknown channel "${channel}" - expected ${CHANNELS.join(', ')}`)

const packageFile = (dir) => `packages/${dir}/package.json`
const workspace = readdirSync('packages', { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(packageFile(entry.name)))
  .map(({ name: dir }) => ({ dir, pkg: JSON.parse(readFileSync(packageFile(dir), 'utf8')) }))
const byName = new Map(workspace.map((entry) => [entry.pkg.name, entry]))
const byDir = new Map(workspace.map((entry) => [entry.dir, entry]))

// Published dependencies only - devDependencies never reach a consumer's install.
const workspaceDeps = ({ pkg }) =>
  Object.entries({ ...pkg.dependencies, ...pkg.peerDependencies })
    .filter(([, spec]) => spec.startsWith('workspace:'))
    .map(([name]) => byName.get(name))
    .filter(Boolean)

// Every version of a package on npm; [] before its first publish. Read from the registry, as
// check-release-notes does, so no `npm` binary is looked up on PATH.
const fetchVersions = async (name) => {
  const response = await fetch(`${REGISTRY}/${name}`, { signal: AbortSignal.timeout(15_000) })
  if (response.status === 404) return []
  if (!response.ok) fail(`The npm registry answered ${response.status} for ${name}`)
  return Object.keys((await response.json()).versions ?? {})
}

// Fetched once for every publishable package, in parallel; the checks below only read it.
const published = new Map(
  await Promise.all(
    workspace
      .filter(({ pkg }) => !pkg.private)
      .map(async ({ pkg }) => [pkg.name, await fetchVersions(pkg.name)])
  )
)
const publishedVersions = (name) => published.get(name) ?? []

// The N of every `<target>-<channel>.N` on npm.
const prereleaseNumbers = (versions, target) => {
  const prefix = `${target}-${channel}.`
  return versions
    .filter((version) => version.startsWith(prefix))
    .map((version) => Number(version.slice(prefix.length)))
    .filter(Number.isInteger)
}

const setVersion = (entry, version) => {
  console.error(`${entry.pkg.name}: ${entry.pkg.version} -> ${version}`)
  entry.pkg.version = version
  writeFileSync(packageFile(entry.dir), `${JSON.stringify(entry.pkg, null, 2)}\n`)
}

const requested = args.map((dir) => byDir.get(dir) ?? fail(`Unknown package: ${dir}`))

if (channel !== 'stable') {
  for (const { pkg } of requested) {
    if (pkg.version.includes('-')) {
      fail(`${pkg.name}: package.json must hold the target version, not ${pkg.version}`)
    }
  }
}

const { pending: run, released } = splitReleased(requested, publishedVersions)
for (const { pkg } of released)
  console.error(`::notice::${pkg.name}@${pkg.version} is already on npm - skipped.`)
if (run.length === 0)
  console.error('::notice::Every package is already on npm - nothing to publish.')

const lockstepProblem = lockstepRunProblem(
  run.map(({ pkg }) => pkg.name),
  JSON.parse(readFileSync('package.json', 'utf8')).lockstep,
  released.map(({ pkg }) => pkg.name)
)
if (lockstepProblem) fail(lockstepProblem)

// Dependencies first, so a dependent never points at a version not yet on npm. The lockstep set goes in
// the order of its list, the command line last: it names every package of the family at its version
// without depending on them, so no dependency edge would put it after them.
const lockstepOrder = JSON.parse(readFileSync('package.json', 'utf8')).lockstep
const rank = ({ pkg }) => {
  const index = lockstepOrder.indexOf(pkg.name)
  return index === -1 ? lockstepOrder.length : index
}
run.sort((a, b) => rank(a) - rank(b))
const ordered = []
const visit = (entry) => {
  if (ordered.includes(entry)) return
  workspaceDeps(entry)
    .filter((dep) => run.includes(dep))
    .forEach(visit)
  ordered.push(entry)
}
run.forEach(visit)

if (channel !== 'stable') {
  // The lockstep packages share one N, one above the highest any of them has: a run that left one
  // behind (a failed publish) must not leave the family on different versions, since each names the
  // others at its own version (the command line's starters do).
  const lockstep = new Set(JSON.parse(readFileSync('package.json', 'utf8')).lockstep)
  const nextNumber = (entries) => {
    const numbers = entries.flatMap((entry) =>
      prereleaseNumbers(publishedVersions(entry.pkg.name), entry.pkg.version)
    )
    return numbers.length ? Math.max(...numbers) + 1 : 0
  }
  const lockstepNumber = nextNumber(ordered.filter(({ pkg }) => lockstep.has(pkg.name)))
  for (const entry of ordered) {
    const number = lockstep.has(entry.pkg.name) ? lockstepNumber : nextNumber([entry])
    setVersion(entry, `${entry.pkg.version}-${channel}.${number}`)
  }

  const pointed = new Set()
  for (const dep of ordered.flatMap(workspaceDeps)) {
    if (run.includes(dep) || pointed.has(dep) || dep.pkg.private) continue
    pointed.add(dep)
    const target = dep.pkg.version
    const versions = publishedVersions(dep.pkg.name)
    if (versions.includes(target)) continue
    const numbers = prereleaseNumbers(versions, target)
    if (numbers.length === 0) {
      fail(`${dep.pkg.name}@${target} has no ${channel} on npm yet - publish ${dep.dir} first.`)
    }
    setVersion(dep, `${target}-${channel}.${Math.max(...numbers)}`)
  }
}

// A stable run publishes `^<target>` for each workspace dependency, so that target must
// already be on npm - or be published earlier in this run.
if (channel === 'stable') {
  for (const dep of new Set(ordered.flatMap(workspaceDeps))) {
    if (run.includes(dep) || dep.pkg.private) continue
    if (!publishedVersions(dep.pkg.name).includes(dep.pkg.version)) {
      fail(`${dep.pkg.name}@${dep.pkg.version} is not on npm yet - publish ${dep.dir} first.`)
    }
  }
}

console.log(`PKGS=${ordered.map(({ dir }) => dir).join(' ')}`)
