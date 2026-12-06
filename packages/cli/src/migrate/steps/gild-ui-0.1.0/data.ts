// The step's data: the inventory of every difference between @soroush.tech/design-system 2.2.0
// and Gild UI 0.1.0 (`inventory/`, made for #171). What the step reports reads its text from
// `inventory.json`, and where an old import goes comes from `imports.json`, so neither can drift
// from the other.
import { compareText } from '../../../compareText'
import { STYLED_SYSTEM_VERSION } from '../../../designSystemPackage'
import importsJson from './inventory/imports.json'
import inventoryJson from './inventory/inventory.json'

interface InventoryItem {
  id: string
  area: string
  kind: 'mechanical' | 'manual'
  from: string
  to: string
  /** The inventory's own note: what changed, and what the step does about it. */
  how: string
  /** What a person reads for a place the step reports: what is wrong there, and what to do. */
  message?: string
  /** The page of the docs the message ends on, as `docsLink` takes it. */
  guide?: string
}

interface ImportRow {
  name: string
  kind: 'value' | 'type'
  status: 'kept' | 'moved' | 'removed'
  to: string | null
  rule: string
}

interface ImportPath {
  from: string
  exports: ImportRow[]
}

const ITEMS = new Map((inventoryJson as InventoryItem[]).map((item) => [item.id, item]))

/**
 * A page of the docs, by its markdown file in the repository and a heading's anchor
 * (`packages/react/docs/theming.md#defining-and-registering-your-themes`), as the file on GitHub.
 * The docs site is deployed with a stable release only (2026-12-05), so a link to it is dead while
 * Gild UI is a prerelease; the file on GitHub is there for every version, and a link that does not
 * depend on the version keeps the fixtures the same when a release is cut. Every link the step
 * prints or writes is built here.
 */
export const docsLink = (file: string): string =>
  `https://github.com/soroush-tech/gild-ui/blob/main/${file}`

/**
 * The report message of an item: its `message`, what a person reads, after `detail`, which says
 * what is at the place found, and the link to its `guide`. Only an item with a `message` is reported.
 */
export function inventoryMessage(id: string, detail?: string): string {
  const item = ITEMS.get(id)
  if (!item?.message) throw new Error(`The inventory has no message for ${id}.`)
  const lead = detail ? `${detail} ` : ''
  const guide = item.guide ? ` The guide: ${docsLink(item.guide)}` : ''
  return `[${id}] ${lead}${item.message}${guide}`
}

/** Something a person has to decide, with the stable code of its kind. */
export interface Finding {
  code: string
  message: string
}

/** A finding of an inventory item: its code is the item's id. */
export function inventoryFinding(id: string, detail?: string): Finding {
  return { code: id, message: inventoryMessage(id, detail) }
}

/** A finding of a kind the inventory has no item for: `[CODE]` leads its message. */
export const finding = (code: string, text: string): Finding => ({
  code,
  message: `[${code}] ${text}`,
})

/** The packages the step moves away from, and the ones they become. */
export const OLD_PACKAGES = [
  '@soroush.tech/design-system',
  '@soroush.tech/markdown',
  '@soroush.tech/hooks',
] as const

export const REACT = '@gild-ui/react'
export const CORE = '@gild-ui/core'
export const HOOKS = '@gild-ui/hooks'
export const MARKDOWN = '@gild-ui/react-markdown'
export const STYLED_SYSTEM = '@soroush.tech/styled-system'
/** The version of it Gild UI depends on, and the range an app that has none gets. */
export { STYLED_SYSTEM_VERSION }
export const STYLED_SYSTEM_RANGE = `^${STYLED_SYSTEM_VERSION}`

/**
 * The entry of `@gild-ui/react` each styling-system name is imported from: one entry per name. A
 * name that has none (the three types of the root) is imported from the root.
 */
const REACT_ENTRY_OF_NAME: Record<string, string> = {
  ThemeProvider: 'ThemeProvider',
  LayoutProvider: 'LayoutProvider',
  LayoutProviderProps: 'LayoutProvider',
  useTheme: 'useTheme',
  useDefaultProps: 'useDefaultProps',
  withTheme: 'withTheme',
  styled: 'styled',
  css: 'css',
  keyframes: 'keyframes',
  Global: 'Global',
  StyleSheet: 'StyleSheet',
  useStyle: 'useStyle',
}

/** Where a name goes: the inventory's target, with the root of `@gild-ui/react` split by name. */
function entryOf(name: string, target: string): string {
  if (target !== REACT) return target
  const entry = REACT_ENTRY_OF_NAME[name]
  return entry ? `${REACT}/${entry}` : REACT
}

/** The entries `entryOf` can answer for the styling system, for the test that checks they exist. */
export const REACT_ENTRIES = [...new Set(Object.values(REACT_ENTRY_OF_NAME))]

const PATHS = new Map(
  (importsJson.paths as unknown as ImportPath[]).map((path) => [
    path.from,
    new Map(path.exports.map((row) => [row.name, row])),
  ])
)

/** What `import { name } from path` becomes: a module, or `removed`, or `undefined` for a name not in the inventory. */
export function resolveName(
  path: string,
  name: string
): { to: string } | { removed: string } | undefined {
  const row = PATHS.get(path)?.get(name)
  if (!row) return undefined
  return row.to === null ? { removed: row.rule } : { to: entryOf(name, row.to) }
}

/** The file of the app's tools that `declare module` augments is the theme of the core package. */
const AUGMENTED_MODULES: Record<string, string> = {
  '@soroush.tech/design-system/theme': `${CORE}/theme`,
}

/** How an old module specifier moves: to one module, to several by name, or nowhere known. */
export type PathRule =
  | { kind: 'uniform'; to: string }
  | { kind: 'split' }
  | { kind: 'unknown' }
  | undefined

const SUBPATH_PACKAGES: [string, string][] = [
  ['@soroush.tech/markdown/', `${MARKDOWN}/`],
  ['@soroush.tech/hooks/', `${HOOKS}/`],
  ['@soroush.tech/design-system/utils/test/', `${REACT}/utils/test/`],
]

/** The rule for an old specifier, or `undefined` when it is not one of the old packages'. */
export function ruleOfPath(specifier: string): PathRule {
  const isOurs = OLD_PACKAGES.some((name) => specifier === name || specifier.startsWith(`${name}/`))
  if (!isOurs) return undefined
  const names = PATHS.get(specifier)
  if (names) {
    const targets = new Set([...names.values()].map((row) => row.to && entryOf(row.name, row.to)))
    const [only] = targets
    return targets.size === 1 && only ? { kind: 'uniform', to: only } : { kind: 'split' }
  }
  for (const [from, to] of SUBPATH_PACKAGES) {
    if (specifier.startsWith(from))
      return { kind: 'uniform', to: to + specifier.slice(from.length) }
  }
  return { kind: 'unknown' }
}

/**
 * The module a `declare module` block of an old specifier becomes, when it has a rule of its own. A
 * block of the old theme that opens with `interface Theme` opens as the core's entry of `ThemeShape`,
 * which that interface becomes (see `splitShape` in `theme.ts`).
 */
export const augmentedModule = (specifier: string, opensWithTheme = false): string | undefined =>
  opensWithTheme && AUGMENTED_MODULES[specifier] ? `${CORE}/internal` : AUGMENTED_MODULES[specifier]

/** The modules the names of an old path go to, for a message about a path that has to be split. */
export function targetsOfPath(path: string): string[] {
  const rows = [...(PATHS.get(path)?.values() ?? [])]
  const targets = rows.filter((row) => row.to !== null).map((row) => entryOf(row.name, row.to!))
  return [...new Set(targets)].sort(compareText)
}

/**
 * The previous engine's packages and the marks it left, as the inventory names them: what the step
 * looks for in an app. Nothing else in the step names them.
 */
export const PREVIOUS_ENGINE = {
  scope: '@emotion/',
  server: '@emotion/server',
  /** What an import of it is replaced by, per name (STY-014). */
  replacements: {
    css: 'css from @gild-ui/react/css',
    keyframes: 'keyframes from @gild-ui/react/keyframes',
    Global: 'Global from @gild-ui/react/Global',
    useTheme: 'useTheme from @gild-ui/react/useTheme',
    ThemeProvider: 'ThemeProvider from @gild-ui/react/ThemeProvider',
    default: 'styled from @gild-ui/react/styled',
    createCache: 'createCache from @gild-ui/react/engine',
    CacheProvider: 'CacheProvider from @gild-ui/react/engine',
  } as Record<string, string>,
  /** A line that reads what it rendered: its class names and style elements (STY-011). */
  output: new RegExp(
    [
      /data-emotion/,
      /[[]class[\\^*$|~]?=\s*["']?css-/,
      /(?:^|[\s"'`.])css-[0-9a-z]{5,}(?:-[A-Za-z]\w*)?\b/,
    ]
      .map((pattern) => pattern.source)
      .join('|')
  ),
  /** A line that sets it up: the JSX import source, the Babel plugins and the Jest serializer (DEP-009). */
  settings:
    /@jsxImportSource\s+@emotion|jsxImportSource['"]?\s*[:=]\s*['"]@emotion|@emotion\/(?:babel|jest)/,
}

/** A file is read only when it can hold something of the inventory: this is what it looks for. */
export const RELEVANT = new RegExp(
  String.raw`@soroush\.tech/(?:design-system|markdown|hooks)|${PREVIOUS_ENGINE.scope}|jsxImportSource|data-emotion|css-[0-9a-z]{5,}|useServerInsertedHTML`
)
