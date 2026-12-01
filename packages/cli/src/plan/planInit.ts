import { APP_PACKAGE, CORE_PACKAGE } from '../designSystemPackage'
import { posix } from 'node:path'
import {
  createProvidersSource,
  createSetupSource,
  createThemesSource,
  isSetUpByInit,
  type Scheme,
} from '../templates/templates'
import { readExtensionStyle, toImportSpecifier, type ExtensionStyle } from './importPath'
import { wrapRoot } from './rootEdit'
import { addSetupCall } from './setupWiring'

export type PackageManagerName = 'npm' | 'pnpm' | 'yarn' | 'bun'

export interface PackageManager {
  name: PackageManagerName
  /** Yarn 2 and later, which takes no `--ignore-scripts` flag. */
  isYarnBerry: boolean
}

export interface InstallCommand {
  command: string
  args: string[]
  env: Record<string, string>
}

/** Everything init would do, worked out before anything is written. */
export interface Plan {
  creates: { path: string; content: string }[]
  edits: { path: string; before: string; after: string }[]
  skips: { path: string; reason: string }[]
  /** What init leaves to the developer, with the lines to add. */
  manual: string[]
  install: InstallCommand | undefined
}

export interface InitFacts {
  isTypeScript: boolean
  hasSrcFolder: boolean
  /** The app's root, when exactly one file renders it. */
  root: { path: string; source: string } | undefined
  /** Every file that looked like a root: none, one, or several. */
  rootCandidates: readonly string[]
  hasDesignSystem: boolean
  /** A Parcel app that does not read package exports yet. */
  needsParcelPackageExports: boolean
  packageManager: PackageManager
  /** The version of Gild UI the app gets. */
  version: string
  scheme: Scheme
  /** A file's content, by its path from the app's root, or `undefined` when there is none. */
  readFile: (path: string) => string | undefined
}

const SETUP_DOCS = 'https://gild-ui.soroush.design/react/installation/'

/** The command that adds Gild UI with the app's own package manager, running no scripts. */
export function createInstallCommand(
  { name, isYarnBerry }: PackageManager,
  version: string
): InstallCommand {
  const range = version.includes('-') ? version : `^${version}`
  const specs = [`${APP_PACKAGE}@${range}`, `${CORE_PACKAGE}@${range}`]
  if (name === 'yarn' && isYarnBerry) {
    return { command: 'yarn', args: ['add', ...specs], env: { YARN_ENABLE_SCRIPTS: 'false' } }
  }
  const verb = name === 'npm' ? 'install' : 'add'
  return { command: name, args: [verb, ...specs, '--ignore-scripts'], env: {} }
}

/** The command that installs what package.json lists, with the app's package manager, running no scripts. */
export function createInstallAllCommand({ name, isYarnBerry }: PackageManager): InstallCommand {
  if (name === 'yarn' && isYarnBerry) {
    return { command: 'yarn', args: ['install'], env: { YARN_ENABLE_SCRIPTS: 'false' } }
  }
  return { command: name, args: ['install', '--ignore-scripts'], env: {} }
}

function describeRootProblem(facts: InitFacts): string {
  if (facts.rootCandidates.length === 0) {
    return 'init found no file that calls createRoot(...).render( or ReactDOM.render(.'
  }
  return `init found more than one root (${facts.rootCandidates.join(', ')}) and edits none.`
}

/** Works out the changes, reading files through `facts.readFile` and writing nothing. */
export function planInit(facts: InitFacts): Plan {
  const plan: Plan = { creates: [], edits: [], skips: [], manual: [], install: undefined }
  const extension = facts.isTypeScript ? 'ts' : 'js'
  const themeDir =
    facts.hasSrcFolder || !facts.root
      ? 'src/theme'
      : posix.join(posix.dirname(facts.root.path), 'theme')
  const themesPath = `${themeDir}/themes.${extension}`
  const providersPath = `${themeDir}/Providers.${extension}`
  const setupPath = `${themeDir}/setup.${extension}`
  const style = facts.root ? readExtensionStyle(facts.root.source) : ''

  if (planThemeFiles(plan, facts, { themesPath, providersPath, setupPath, style })) {
    const hasSetup =
      getOwnership(facts, setupPath) === 'ours' ||
      plan.creates.some((file) => file.path === setupPath)
    planRootEdit(plan, facts, { providersPath, setupPath: hasSetup ? setupPath : undefined }, style)
  } else {
    plan.manual.push(`Set up the theme by hand: ${SETUP_DOCS}`)
  }
  if (facts.needsParcelPackageExports) {
    plan.manual.push(
      `Parcel finds ${CORE_PACKAGE}/theme and the subpaths of ${APP_PACKAGE} only once it reads package exports. Add to package.json: "@parcel/resolver-default": { "packageExports": true }`
    )
  }
  if (!facts.hasDesignSystem)
    plan.install = createInstallCommand(facts.packageManager, facts.version)
  return plan
}

interface ThemePaths {
  themesPath: string
  providersPath: string
  setupPath: string
  style: ExtensionStyle
}

/** Whether a file is missing, was written by init, or by someone else. */
function getOwnership(facts: InitFacts, path: string): 'missing' | 'ours' | 'theirs' {
  const content = facts.readFile(path)
  if (content === undefined) return 'missing'
  return isSetUpByInit(content) ? 'ours' : 'theirs'
}

/**
 * Plans the themes and the providers, never over a file init did not write. Returns whether the
 * app ends up with init's providers.
 */
function planThemeFiles(
  plan: Plan,
  facts: InitFacts,
  { themesPath, providersPath, setupPath, style }: ThemePaths
): boolean {
  const themes = getOwnership(facts, themesPath)
  const providers = getOwnership(facts, providersPath)
  const setup = getOwnership(facts, setupPath)

  if (themes === 'missing') {
    plan.creates.push({ path: themesPath, content: createThemesSource(facts) })
  } else if (themes === 'theirs') {
    plan.skips.push({ path: themesPath, reason: 'exists, and init did not write it' })
  }

  if (providers === 'theirs') {
    plan.skips.push({ path: providersPath, reason: 'exists, and init did not write it' })
  } else if (providers === 'missing' && themes === 'theirs') {
    plan.skips.push({
      path: providersPath,
      reason: `would read ${themesPath}, which init did not write`,
    })
  } else if (providers === 'missing') {
    const themesImport = toImportSpecifier(providersPath, themesPath, style)
    plan.creates.push({
      path: providersPath,
      content: createProvidersSource({ ...facts, themesImport }),
    })
  }

  if (setup === 'theirs') {
    plan.skips.push({ path: setupPath, reason: 'exists, and init did not write it' })
  } else if (setup === 'missing' && themes === 'theirs') {
    plan.skips.push({
      path: setupPath,
      reason: `would read ${themesPath}, which init did not write`,
    })
  } else if (setup === 'missing') {
    plan.creates.push({
      path: setupPath,
      content: createSetupSource({
        ...facts,
        themesImport: toImportSpecifier(setupPath, themesPath, style),
        theme: `themes.${facts.scheme}`,
      }),
    })
  }

  return providers === 'ours' || plan.creates.some((file) => file.path === providersPath)
}

/** Plans the root's edit, or the lines to add by hand when init cannot make it. */
function planRootEdit(
  plan: Plan,
  facts: InitFacts,
  { providersPath, setupPath }: { providersPath: string; setupPath: string | undefined },
  style: ExtensionStyle
): void {
  if (!facts.root) {
    plan.manual.push(
      `${describeRootProblem(facts)} In the file that renders your app, import { Providers } from ${providersPath} and wrap the tree it renders: render(<Providers><App /></Providers>).`
    )
    return
  }
  const specifier = toImportSpecifier(facts.root.path, providersPath, style)
  const statement = `import { Providers } from '${specifier}'`
  const { path, source } = facts.root
  const isWrapped = source.includes(`'${specifier}'`) || source.includes(`"${specifier}"`)
  const wrapped = isWrapped ? source : wrapRoot(source, statement, /\.[jt]sx$/.test(path))
  const after =
    wrapped !== null && setupPath
      ? addSetupCall(wrapped, toImportSpecifier(path, setupPath, style))
      : wrapped
  if (after === null) {
    const call = setupPath
      ? `, import { setup } from '${toImportSpecifier(path, setupPath, style)}' and call setup() before anything renders`
      : ''
    plan.manual.push(
      `${path} is not the standard shape, so init leaves it as it is. Add ${statement} to it${call}, and wrap the tree it renders: render(<Providers><App /></Providers>).`
    )
  } else if (after !== source) {
    plan.edits.push({ path, before: source, after })
  }
}

/** Whether the plan has nothing to write or install. */
export function isPlanEmpty(plan: Plan): boolean {
  return plan.creates.length === 0 && plan.edits.length === 0 && !plan.install
}
