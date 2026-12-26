// package.json: the packages the app needs after the move, and the ones it no longer does. The
// runner itself puts `@gild-ui/react` where `@soroush.tech/design-system` was, so this adds the
// rest: what the imports now reach, and takes out what the old packages brought in.
import type { PackageJson } from '#src/detect/detect'
import {
  compareVersions,
  readNpmrcPrefix,
  readRangeMinimum,
  toAppRange,
} from '#src/migrate/versions'
import type { Change, DependencySection } from '#src/migrate/step'
import type { FileReport } from './imports'
import {
  CORE,
  HOOKS,
  inventoryFinding,
  inventoryMessage,
  type Finding,
  MARKDOWN,
  PREVIOUS_ENGINE,
  REACT,
  STYLED_SYSTEM,
  STYLED_SYSTEM_VERSION,
} from './data'

const GILD_VERSION = '0.1.0'
const GILD_RANGE = `^${GILD_VERSION}`
const REACT_MINIMUM = '19.2.8'
/** The jsdom whose `getComputedStyle` applies a rule inside a cascade layer (DEP-010). */
const JSDOM_VERSION = '31.0.1'
const JSDOM_MINIMUM = '31.0.0'

type Manifest = PackageJson & {
  scripts?: Record<string, string>
  overrides?: Record<string, unknown>
  resolutions?: Record<string, unknown>
  pnpm?: { overrides?: Record<string, unknown> }
}

/** What the files of the app say, collected for the package.json that goes with them. */
export interface AppFacts {
  /** Every module of a Gild UI package, or of styled-system, the app imports after the step. */
  modules: Set<string>
  /** The text of every source file, to tell whether a package of the previous engine is still imported. */
  sources: string[]
  /** The old packages the app lists in package.json. */
  listed: ReadonlySet<string>
  /** The old packages a file still reads a file of by another path (IMP-INSIDE): they stay. */
  inside: Set<string>
}

/** The section of package.json that lists `name`, `dependencies` first. */
export const sectionOf = (packageJson: PackageJson, name: string): DependencySection | undefined =>
  (['dependencies', 'devDependencies'] as const).find(
    (section) => packageJson[section]?.[name] !== undefined
  )

/** The line of a quoted key in package.json, for a report. */
function lineOfKey(text: string, key: string): number {
  return text.split('\n').findIndex((line) => line.includes(`"${key}"`)) + 1
}

const isLow = (range: unknown, minimum: string): boolean => {
  const lowest = typeof range === 'string' ? readRangeMinimum(range) : undefined
  return lowest !== undefined && compareVersions(lowest, minimum) < 0
}

/**
 * The markdown and hooks packages the app moves to their new names, in the section and range style
 * they were in; one the app imports and did not list takes `newPrefix`, the prefix of `.npmrc`.
 */
function planSiblings(
  packageJson: PackageJson,
  facts: AppFacts,
  isUsed: (name: string) => boolean,
  designSystem: DependencySection,
  newPrefix: string
): Change[] {
  const changes: Change[] = []
  for (const [oldName, newName] of [
    ['@soroush.tech/markdown', MARKDOWN],
    ['@soroush.tech/hooks', HOOKS],
  ]) {
    const section = sectionOf(packageJson, oldName)
    if (section) {
      const range = toAppRange(GILD_VERSION, packageJson[section]![oldName], newPrefix)
      changes.push({ kind: 'dependency', action: 'add', name: newName, range, section })
      if (!facts.inside.has(oldName)) {
        changes.push({ kind: 'dependency', action: 'remove', name: oldName })
      }
    } else if (isUsed(newName)) {
      changes.push({
        kind: 'dependency',
        action: 'add',
        name: newName,
        range: toAppRange(GILD_VERSION, undefined, newPrefix),
        section: designSystem,
      })
    }
  }
  return changes
}

/**
 * The old packages a file still reads a file of (IMP-INSIDE), kept as devDependencies at the range
 * the app had, so the import resolves until the person changes it: one in `dependencies` moves. The
 * `add` keeps the design system too, which the runner removes otherwise.
 */
function planKept(packageJson: PackageJson, facts: AppFacts): Change[] {
  return [...facts.inside].flatMap((name): Change[] => {
    const section = sectionOf(packageJson, name)
    if (!section) return []
    const range = packageJson[section]![name]
    const keep: Change = {
      kind: 'dependency',
      action: 'add',
      name,
      range,
      section: 'devDependencies',
    }
    if (section === 'devDependencies') return [keep]
    return [{ kind: 'dependency', action: 'remove', name }, keep]
  })
}

/**
 * The packages of the previous engine the app lists (every `@emotion/*`: the engine, its server,
 * its Babel plugin and its Jest serializer) that no file names any more, as the files stand after
 * the step. One a file still names stays.
 */
function planEngineRemovals(packageJson: PackageJson, facts: AppFacts): Change[] {
  const listed = [
    ...Object.keys(packageJson.dependencies ?? {}),
    ...Object.keys(packageJson.devDependencies ?? {}),
  ]
  return [...new Set(listed)]
    .filter((name) => name.startsWith(PREVIOUS_ENGINE.scope))
    .filter(
      (name) =>
        !facts.sources.some((source) => source.includes(`'${name}`) || source.includes(`"${name}`))
    )
    .map((name): Change => ({ kind: 'dependency', action: 'remove', name }))
}

/** React and its DOM package, raised to the range Gild UI needs when the app is below it, in the app's range style. */
function planReactRanges(packageJson: PackageJson): Change[] {
  return ['react', 'react-dom'].flatMap((name): Change[] => {
    const range = packageJson.dependencies?.[name] ?? packageJson.devDependencies?.[name]
    const minimum = range === undefined ? undefined : readRangeMinimum(range)
    return minimum !== undefined && compareVersions(minimum, REACT_MINIMUM) < 0
      ? [{ kind: 'dependency', action: 'update', name, range: toAppRange(REACT_MINIMUM, range) }]
      : []
  })
}

/** jsdom raised to the version that reads styles in cascade layers, when the app lists one below it (DEP-010), in the app's range style. */
function planJsdomRange(packageJson: PackageJson): Change[] {
  const range = packageJson.devDependencies?.jsdom ?? packageJson.dependencies?.jsdom
  return isLow(range, JSDOM_MINIMUM)
    ? [
        {
          kind: 'dependency',
          action: 'update',
          name: 'jsdom',
          range: toAppRange(JSDOM_VERSION, range),
        },
      ]
    : []
}

/**
 * The app's own style-prop package, at exactly the version Gild UI pins (`STYLED_SYSTEM_VERSION`) where
 * the app's range starts at it or below it: one copy, which the registration of the style props
 * reaches. A caret or a tilde would install the newest patch beside Gild UI's pinned one, and the
 * registration would reach that copy alone. A range above it (`^6.2.0`), or one that is no version
 * (`workspace:*`, `>=6`), stays.
 */
function planStyledSystemRange(range: string | undefined): Change[] {
  if (range === undefined || range === STYLED_SYSTEM_VERSION || !/^[~^]?\d/.test(range)) return []
  if (isLow(STYLED_SYSTEM_VERSION, readRangeMinimum(range)!)) return []
  return [
    { kind: 'dependency', action: 'update', name: STYLED_SYSTEM, range: STYLED_SYSTEM_VERSION },
  ]
}

/** The packages the app needs after the move; one it did not list takes `newPrefix`, the prefix of `.npmrc`. */
function planPackages(packageJson: PackageJson, facts: AppFacts, newPrefix: string): Change[] {
  const changes: Change[] = []
  const designSystem = sectionOf(packageJson, '@soroush.tech/design-system') ?? 'dependencies'
  const isUsed = (name: string) =>
    [...facts.modules].some((module) => module === name || module.startsWith(`${name}/`))
  const add = (name: string, range: string, section: DependencySection) =>
    changes.push({ kind: 'dependency', action: 'add', name, range, section })

  if (isUsed(CORE)) add(CORE, toAppRange(GILD_VERSION, undefined, newPrefix), designSystem)
  const styledSystem = sectionOf(packageJson, STYLED_SYSTEM)
  // Exactly the version Gild UI pins, so the app and Gild UI share one copy (planStyledSystemRange).
  if (isUsed(STYLED_SYSTEM) && !styledSystem)
    add(STYLED_SYSTEM, STYLED_SYSTEM_VERSION, designSystem)
  return [
    ...changes,
    ...planSiblings(packageJson, facts, isUsed, designSystem, newPrefix),
    ...planKept(packageJson, facts),
    ...planEngineRemovals(packageJson, facts),
    ...planReactRanges(packageJson),
    ...planJsdomRange(packageJson),
    ...planStyledSystemRange(styledSystem && packageJson[styledSystem]![STYLED_SYSTEM]),
  ]
}

/** The scripts that still run the old package's `init`. */
function reportScripts(packageJson: Manifest, text: string): FileReport[] {
  return Object.entries(packageJson.scripts ?? {})
    .filter(([, command]) => /design-system\s+init/.test(command))
    .map(([name]) => ({
      line: lineOfKey(text, name),
      code: 'DEP-008',
      message: inventoryMessage(
        'DEP-008',
        `The script "${name}" runs \`design-system init\`: run \`npx @gild-ui/cli init\` instead.`
      ),
    }))
}

/** The places that pin React, or its types, below the version Gild UI needs. */
function reportReactPins(packageJson: Manifest, text: string): FileReport[] {
  const reports: FileReport[] = []
  const add = (key: string, found: Finding) =>
    reports.push({ line: lineOfKey(text, key), ...found })
  for (const name of ['react', 'react-dom']) {
    const pins: [string, unknown][] = [
      ['peerDependencies', packageJson.peerDependencies?.[name]],
      ['overrides', packageJson.overrides?.[name]],
      ['resolutions', packageJson.resolutions?.[name]],
      ['overrides', packageJson.pnpm?.overrides?.[name]],
    ]
    for (const [where, range] of pins) {
      if (isLow(range, REACT_MINIMUM)) {
        add(where, inventoryFinding('DEP-006', `\`${where}\` pins ${name} at ${String(range)}.`))
      }
    }
  }
  for (const name of ['@types/react', '@types/react-dom']) {
    const range = packageJson.devDependencies?.[name] ?? packageJson.dependencies?.[name]
    if (isLow(range, '19.0.0'))
      add(name, inventoryFinding('DEP-006', `${name} is at ${range}: use the types of React 19.`))
  }
  return reports
}

/** The old packages the app lists as peers. */
function reportPeers(packageJson: Manifest, text: string): FileReport[] {
  const reports: FileReport[] = []
  const add = (key: string, found: Finding) =>
    reports.push({ line: lineOfKey(text, key), ...found })
  for (const name of ['@soroush.tech/design-system', '@soroush.tech/markdown']) {
    if (packageJson.peerDependencies?.[name] !== undefined) {
      const target = name === '@soroush.tech/markdown' ? MARKDOWN : REACT
      add(
        name,
        inventoryFinding(
          'DEP-003',
          `${name} is a peer dependency of this package: change it to ${target} ${GILD_RANGE} by hand.`
        )
      )
    }
  }
  return reports
}

function reportManifest(packageJson: Manifest, text: string): FileReport[] {
  return [
    ...reportScripts(packageJson, text),
    ...reportReactPins(packageJson, text),
    ...reportPeers(packageJson, text),
  ]
}

/** The changes and reports of package.json; `npmrc` is the text of the app's `.npmrc`, if it has one. */
export function planManifest(
  packageJson: Manifest,
  text: string,
  facts: AppFacts,
  npmrc?: string
): { changes: Change[]; reports: FileReport[] } {
  return {
    changes: planPackages(packageJson, facts, readNpmrcPrefix(npmrc)),
    reports: reportManifest(packageJson, text),
  }
}
