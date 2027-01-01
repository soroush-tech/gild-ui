import {
  APP_PACKAGE,
  CORE_PACKAGE,
  HYBRID_PACKAGE,
  NEXT_PACKAGE,
  NUXT_PACKAGE,
  VUE_PACKAGE,
} from '../designSystemPackage'
import { posix } from 'node:path'
import type { PackageJson } from '../detect/detect'
import {
  createHybridProvidersSource,
  createHybridSetupSource,
  createNuxtPluginSource,
  createProvidersSource,
  createSetupSource,
  createThemesSource,
  createVuePluginsSource,
  createVueProvidersSource,
  isSetUpByInit,
  isSetupRunOnImport,
  NUXT_SETUP_PLUGINS,
  type Scheme,
  type SetupPlugin,
} from '../templates/templates'
import { readExtensionStyle, toImportSpecifier, type ExtensionStyle } from './importPath'
import { createThemeScript, editNextLayout, REGISTRY_IMPORT, SCRIPT_IMPORT } from './nextLayout'
import { wrapRoot } from './rootEdit'
import {
  addSetupImport,
  describeLateSetup,
  findNextBase,
  wireNextEntries,
  wireSetup,
} from './setupWiring'
import { planAstroVue } from './astroVueWiring'
import { findNuxtBase, planNuxtApp } from './nuxtWiring'
import { planVikeVueRenderer } from './vikeVueWiring'
import { planVueSpaEntry } from './vueSpaWiring'
import { planVikeRenderer } from './vikeWiring'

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
  /**
   * For an app of React Native that runs on the web too, which init sets up with
   * `@gild-ui/react-hybrid` (`hasDesignSystem` then says whether it has that package): whether it has
   * `react-native-svg`, which draws the vector shapes on a phone. `undefined` for a React app.
   */
  hybrid?: { hasSvg: boolean }
  /** For an app of Next.js with the App Router, which init sets up with `@gild-ui/next` too. */
  next?: NextFacts
  /** For an app of Vike, which init sets up in its renderer: vike-react's, or its own hooks. */
  vike?: VikeFacts
  /** For an app of React Router in framework mode, whose root route renders the document. */
  reactRouter?: FrameworkFacts
  /**
   * For a Vue app rendered in the browser (Vite and `createApp`), which init sets up with
   * `@gild-ui/vue` in its entry and its root component.
   */
  vueSpa?: FrameworkFacts
  /** For an Astro app whose parts are Vue components (@astrojs/vue). */
  astroVue?: FrameworkFacts
  /** For a Nuxt app, which init sets up with `@gild-ui/vue` and Gild UI's Nuxt module. */
  nuxt?: NuxtFacts
}

/** What init reads of an app that starts in its framework's entries. */
export interface FrameworkFacts {
  packageJson: PackageJson
  /** Every file of the app's own, by its path from its root. */
  files: readonly string[]
}

/** What init reads of an app of Vike. */
export interface VikeFacts extends FrameworkFacts {
  /** Whether it renders with vike-react, rather than hooks of its own. */
  hasVikeReact: boolean
  /**
   * Whether it renders Vue with vike-vue: init sets it up with `@gild-ui/vue` (`hasDesignSystem`
   * then says whether it has that package).
   */
  hasVikeVue?: boolean
}

/** What init reads of a Nuxt app. */
export interface NuxtFacts extends FrameworkFacts {
  /** Whether it has `@gild-ui/nuxt`, Gild UI's Nuxt module. */
  hasModule: boolean
}

/** What init reads of an app of Next.js. */
export interface NextFacts {
  packageJson: PackageJson
  /** Every file of the app's own, by its path from its root. */
  files: readonly string[]
  /** Whether it has `@gild-ui/next`, the style registry. */
  hasRegistry: boolean
}

const SETUP_DOCS = 'https://gild-ui.soroush.design/react/installation/'
const VUE_DOCS = 'https://gild-ui.soroush.design/vue/'
const HYBRID_DOCS = 'https://gild-ui.soroush.design/react-hybrid/'
const NEXT_DOCS = 'https://gild-ui.soroush.design/react/next/'
const NUXT_DOCS = 'https://gild-ui.soroush.design/vue/nuxt/'

/** The command that adds Gild UI with the app's own package manager, running no scripts. */
export function createInstallCommand(
  packageManager: PackageManager,
  version: string,
  appPackage = APP_PACKAGE
): InstallCommand {
  return createAddCommand(packageManager, version, [appPackage, CORE_PACKAGE])
}

/** The command that adds `packages` of Gild UI at `version`, with the app's package manager, running no scripts. */
export function createAddCommand(
  { name, isYarnBerry }: PackageManager,
  version: string,
  packages: readonly string[]
): InstallCommand {
  const range = version.includes('-') ? version : `^${version}`
  const specs = packages.map((name) => `${name}@${range}`)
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
  if (facts.hybrid) return planHybridInit(facts, facts.hybrid)
  if (facts.next) return planNextInit(facts, facts.next)
  if (facts.vike) return planVikeInit(facts, facts.vike)
  if (facts.reactRouter) return planReactRouterInit(facts, facts.reactRouter)
  if (facts.nuxt) return planNuxtInit(facts, facts.nuxt)
  if (facts.vueSpa) return planVueSpaInit(facts, facts.vueSpa)
  if (facts.astroVue) return planAstroVueInit(facts, facts.astroVue)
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
  const templates: ThemeTemplates = {
    themes: createThemesSource(facts),
    providers: (themesImport) => createProvidersSource({ ...facts, themesImport }),
    setup: (themesImport) =>
      createSetupSource({ ...facts, themesImport, theme: `themes.${facts.scheme}` }),
  }

  if (planThemeFiles(plan, facts, { themesPath, providersPath, setupPath, style }, templates)) {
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

/**
 * Sets up an app of React Native that runs on the web too with `@gild-ui/react-hybrid`: the themes,
 * the providers and the setup, in `src/theme` (`theme` in an app with no `src`), and the install. Its
 * entry is not one standard shape (`registerRootComponent`, `AppRegistry`, Expo Router's root layout),
 * so init edits none: the lines to add are left to the developer, once, when it writes the files.
 */
function planHybridInit(facts: InitFacts, { hasSvg }: { hasSvg: boolean }): Plan {
  const plan: Plan = { creates: [], edits: [], skips: [], manual: [], install: undefined }
  const extension = facts.isTypeScript ? 'ts' : 'js'
  const themeDir = facts.hasSrcFolder ? 'src/theme' : 'theme'
  const paths: ThemePaths = {
    themesPath: `${themeDir}/themes.${extension}`,
    providersPath: `${themeDir}/Providers.${extension}`,
    setupPath: `${themeDir}/setup.${extension}`,
    style: '',
  }
  const templates: ThemeTemplates = {
    themes: createThemesSource({ ...facts, appPackage: HYBRID_PACKAGE }),
    providers: (themesImport) => createHybridProvidersSource({ ...facts, themesImport }),
    setup: (themesImport) =>
      createHybridSetupSource({ ...facts, themesImport, theme: `themes.${facts.scheme}` }),
  }
  const isCreated = (path: string) => plan.creates.some((file) => file.path === path)

  if (planThemeFiles(plan, facts, paths, templates)) {
    if (isCreated(paths.setupPath)) {
      plan.manual.push(
        `Import ${paths.setupPath} first in the entry of the app (the file that calls registerRootComponent or AppRegistry.registerComponent, or app/_layout of Expo Router), before any other import: importing it configures the engine, before any module that styles.`
      )
    }
    if (isCreated(paths.providersPath)) {
      plan.manual.push(
        `Wrap what the root component renders in <Providers> (import { Providers } from ${paths.providersPath}): the App given to registerRootComponent or AppRegistry, or the root layout of Expo Router.`
      )
    }
  } else {
    plan.manual.push(`Set up the theme by hand: ${HYBRID_DOCS}`)
  }
  if (!hasSvg) {
    plan.manual.push(
      'On a phone, the vector shapes (Icon, Checkbox, Radio, the progress circles) are drawn with react-native-svg, which this app does not have: add it with the tool that picks the version of your React Native (npx expo install react-native-svg in an Expo app).'
    )
  }
  if (!facts.hasDesignSystem) {
    plan.install = createInstallCommand(facts.packageManager, facts.version, HYBRID_PACKAGE)
  }
  return plan
}

/**
 * Sets up an app of Next.js's App Router: the themes, the providers (a client component) and the
 * setup in `src/theme` (`theme` in an app with no `src`), `setup()` in `register()` of
 * `instrumentation.ts`, the setup module imported first in `instrumentation-client.ts` and the root
 * layout, and in that layout the theme script, the style registry and the providers. A policy of
 * the app's own (a Content-Security-Policy) is left as it is.
 */
function planNextInit(facts: InitFacts, next: NextFacts): Plan {
  const plan: Plan = { creates: [], edits: [], skips: [], manual: [], install: undefined }
  const extension = facts.isTypeScript ? 'ts' : 'js'
  const base = findNextBase(next.files)
  const paths: ThemePaths = {
    themesPath: `${base}theme/themes.${extension}`,
    providersPath: `${base}theme/Providers.${extension}`,
    setupPath: `${base}theme/setup.${extension}`,
    style: '',
  }
  const templates: ThemeTemplates = {
    themes: createThemesSource(facts),
    providers: (themesImport) =>
      createProvidersSource({ ...facts, themesImport, isClientComponent: true }),
    setup: (themesImport) =>
      createSetupSource({ ...facts, themesImport, theme: `themes.${facts.scheme}` }),
  }

  if (planThemeFiles(plan, facts, paths, templates)) {
    const hasSetup =
      getOwnership(facts, paths.setupPath) === 'ours' ||
      plan.creates.some((file) => file.path === paths.setupPath)
    if (hasSetup) {
      const app = { ...next, readFile: facts.readFile, listFiles: () => [...next.files] }
      const wiring = wireNextEntries(app, paths.setupPath)
      plan.creates.push(...wiring.creates)
      plan.edits.push(...wiring.edits)
      plan.manual.push(...wiring.manual.map(({ text }) => text))
    }
    planNextLayout(plan, facts, next.files, base, {
      providersPath: paths.providersPath,
      setupPath: hasSetup ? paths.setupPath : undefined,
    })
  } else {
    plan.manual.push(`Set up the theme by hand: ${NEXT_DOCS}`)
  }
  const policy = next.files.find(
    (path) =>
      /^(?:(?:src\/)?(?:proxy|middleware)|next\.config)\.[cm]?[jt]s$/.test(path) &&
      /content-security-policy/i.test(facts.readFile(path)!)
  )
  if (policy) {
    plan.manual.push(
      `${policy} sets a Content-Security-Policy, which init leaves as it is. With a nonce in its style-src, give the engine the nonce of each request (setNonceSource of ${APP_PACKAGE}/engine) and pass it to ThemeScript in the root layout: ${NEXT_DOCS}`
    )
  }
  const packages = [
    ...(facts.hasDesignSystem ? [] : [APP_PACKAGE, CORE_PACKAGE]),
    ...(next.hasRegistry ? [] : [NEXT_PACKAGE]),
  ]
  if (packages.length > 0) {
    plan.install = createAddCommand(facts.packageManager, facts.version, packages)
  }
  return plan
}

/**
 * Why init leaves the file that renders the document (`kind`, at `path`) to the developer: there is
 * none, or it is not the standard shape.
 */
function describeUneditedDocument(path: string, isFound: boolean, kind: string): string {
  return isFound
    ? `${path} is not the standard shape (one <html>, and one <body> that holds the page), so init leaves it as it is.`
    : `init found no ${kind} (${path}).`
}

/** Plans the root layout's edit, or the lines to add by hand when init cannot make it. */
function planNextLayout(
  plan: Plan,
  facts: InitFacts,
  files: readonly string[],
  base: string,
  { providersPath, setupPath }: { providersPath: string; setupPath: string | undefined }
): void {
  const layout = files.find((path) =>
    new RegExp(String.raw`^${base}app/layout\.[jt]sx?$`).test(path)
  )
  const path = layout ?? `${base}app/layout.${facts.isTypeScript ? 'tsx' : 'jsx'}`
  const source = layout === undefined ? '' : facts.readFile(layout)!
  const style = readExtensionStyle(source)
  const providers = toImportSpecifier(path, providersPath, style)
  const setup = setupPath && toImportSpecifier(path, setupPath, style)
  const edited =
    layout === undefined ? undefined : editNextLayout(source, { providers, scheme: facts.scheme })
  const after = edited !== undefined && setup ? addSetupImport(edited, setup) : edited
  const late = setup && layout !== undefined && describeLateSetup(path, source, setup)
  if (late) plan.manual.push(late)
  if (after === undefined) {
    const found = describeUneditedDocument(path, layout !== undefined, 'root layout')
    const setupLines = setup ? `import '${setup}'\n` : ''
    plan.manual.push(
      `${found} In the root layout${setup ? ', the import of the setup module first' : ''}:

${setupLines}${REGISTRY_IMPORT}
${SCRIPT_IMPORT}
import { Providers } from '${providers}'

Put ${createThemeScript(facts.scheme)} in <head>, add suppressHydrationWarning to <html>, and wrap what <body> holds: <StyleRegistry><Providers>{children}</Providers></StyleRegistry>.`
    )
  } else if (after !== source) {
    plan.edits.push({ path, before: source, after })
  }
}

/** The paths and the templates of the theme files in `themeDir`, the providers not a client component. */
function getThemeFiles(
  facts: InitFacts,
  themeDir: string
): { paths: ThemePaths; templates: ThemeTemplates } {
  const extension = facts.isTypeScript ? 'ts' : 'js'
  return {
    paths: {
      themesPath: `${themeDir}/themes.${extension}`,
      providersPath: `${themeDir}/Providers.${extension}`,
      setupPath: `${themeDir}/setup.${extension}`,
      style: '',
    },
    templates: {
      themes: createThemesSource(facts),
      providers: (themesImport) => createProvidersSource({ ...facts, themesImport }),
      setup: (themesImport) =>
        createSetupSource({ ...facts, themesImport, theme: `themes.${facts.scheme}` }),
    },
  }
}

/** Whether the app ends up with init's setup module: written by init before, or now. */
const hasOwnSetup = (plan: Plan, facts: InitFacts, setupPath: string) =>
  getOwnership(facts, setupPath) === 'ours' || plan.creates.some((file) => file.path === setupPath)

/**
 * Sets up an app of Vike: the themes, the providers and the setup in `src/theme` (`theme` in an app
 * with no `src`), `setup()` in `+onCreateGlobalContext`, and the renderer - vike-react's `+Wrapper`
 * and `+headHtmlEnd`, or the lines to add to the app's own render hooks, which are never edited.
 */
function planVikeInit(facts: InitFacts, vike: VikeFacts): Plan {
  if (vike.hasVikeVue) return planVikeVueInit(facts, vike)
  const plan: Plan = { creates: [], edits: [], skips: [], manual: [], install: undefined }
  const { paths, templates } = getThemeFiles(facts, facts.hasSrcFolder ? 'src/theme' : 'theme')
  if (planThemeFiles(plan, facts, paths, templates)) {
    if (hasOwnSetup(plan, facts, paths.setupPath)) {
      const app = { ...vike, readFile: facts.readFile, listFiles: () => [...vike.files] }
      const wiring = wireSetup(app, paths.setupPath)
      plan.creates.push(...wiring.creates)
      plan.edits.push(...wiring.edits)
      plan.manual.push(...wiring.manual.map(({ text }) => text))
    }
    const renderer = planVikeRenderer({ ...facts, ...vike }, paths.providersPath)
    plan.creates.push(...renderer.creates)
    plan.manual.push(...renderer.manual)
  } else {
    plan.manual.push(`Set up the theme by hand: ${SETUP_DOCS}`)
  }
  if (!facts.hasDesignSystem)
    plan.install = createInstallCommand(facts.packageManager, facts.version)
  return plan
}

/**
 * The theme files of a Vue app in `themeDir`: the themes and the setup of the Vue package, the
 * providers, a Vue component, and the plugins module. Plans them as `planThemeFiles` does, and the
 * plugins module, which reads no theme, on its own. Returns their paths, and whether the app ends up
 * with init's providers.
 */
function planVueThemeFiles(
  plan: Plan,
  facts: InitFacts,
  themeDir: string,
  setupPlugins: readonly SetupPlugin[] = []
): { paths: ThemePaths & { pluginsPath: string }; hasProviders: boolean } {
  const extension = facts.isTypeScript ? 'ts' : 'js'
  const paths: ThemePaths & { pluginsPath: string } = {
    themesPath: `${themeDir}/themes.${extension}`,
    providersPath: `${themeDir}/Providers.vue`,
    setupPath: `${themeDir}/setup.${extension}`,
    pluginsPath: `${themeDir}/plugins.${extension}`,
    style: '',
  }
  const templates: ThemeTemplates = {
    themes: createThemesSource({ ...facts, appPackage: VUE_PACKAGE }),
    providers: (themesImport) => createVueProvidersSource({ ...facts, themesImport }),
    setup: (themesImport) =>
      createSetupSource({
        ...facts,
        themesImport,
        theme: `themes.${facts.scheme}`,
        appPackage: VUE_PACKAGE,
        plugins: setupPlugins,
      }),
  }
  const hasProviders = planThemeFiles(plan, facts, paths, templates)
  const plugins = getOwnership(facts, paths.pluginsPath)
  if (plugins === 'missing') {
    plan.creates.push({ path: paths.pluginsPath, content: createVuePluginsSource(facts) })
  } else if (plugins === 'theirs') {
    plan.skips.push({ path: paths.pluginsPath, reason: 'exists, and init did not write it' })
  }
  return { paths, hasProviders }
}

/** Whether the app ends up with init's plugins module: written by init before, or now. */
const hasOwnPlugins = (plan: Plan, facts: InitFacts, pluginsPath: string) =>
  getOwnership(facts, pluginsPath) === 'ours' ||
  plan.creates.some((file) => file.path === pluginsPath)

/**
 * Sets up an app of Vike that renders Vue with vike-vue: the themes, the providers (a Vue
 * component), the setup and the plugins module in `src/theme` (`theme` in an app with no `src`),
 * `setup()` in `+onCreateGlobalContext`, and the renderer: `+Layout.vue`, `+headHtmlEnd` and
 * `+onCreateApp` next to the +config that extends vike-vue.
 */
function planVikeVueInit(facts: InitFacts, vike: VikeFacts): Plan {
  const plan: Plan = { creates: [], edits: [], skips: [], manual: [], install: undefined }
  const { paths, hasProviders } = planVueThemeFiles(
    plan,
    facts,
    facts.hasSrcFolder ? 'src/theme' : 'theme'
  )
  if (hasProviders && hasOwnPlugins(plan, facts, paths.pluginsPath)) {
    if (hasOwnSetup(plan, facts, paths.setupPath)) {
      const app = { ...vike, readFile: facts.readFile, listFiles: () => [...vike.files] }
      const wiring = wireSetup(app, paths.setupPath)
      plan.creates.push(...wiring.creates)
      plan.edits.push(...wiring.edits)
      plan.manual.push(...wiring.manual.map(({ text }) => text))
    }
    const renderer = planVikeVueRenderer({ ...facts, ...vike }, paths)
    plan.creates.push(...renderer.creates)
    plan.edits.push(...renderer.edits)
    plan.manual.push(...renderer.manual)
  } else {
    plan.manual.push(`Set up the theme by hand: ${VUE_DOCS}`)
  }
  if (!facts.hasDesignSystem) {
    plan.install = createInstallCommand(facts.packageManager, facts.version, VUE_PACKAGE)
  }
  return plan
}

/**
 * The Astro config as the setup's wiring leaves it, and that edit of `plan`, which then holds both
 * changes: `config` is `undefined` when the app has none.
 */
function readAstroConfig(
  plan: Plan,
  facts: InitFacts,
  files: readonly string[]
): {
  config: { path: string; source: string } | undefined
  configEdit: Plan['edits'][number] | undefined
} {
  const configPath = files.find((path) => /^astro\.config\.[cm]?[jt]s$/.test(path))
  if (configPath === undefined) return { config: undefined, configEdit: undefined }
  const configEdit = plan.edits.find((edit) => edit.path === configPath)
  const source = configEdit?.after ?? facts.readFile(configPath)!
  return { config: { path: configPath, source }, configEdit }
}

/**
 * Sets up an Astro app whose parts are Vue components: the Vue theme files in `src/theme`, `setup()`
 * in an integration of `astro.config`, the app's entry of Vue (its plugins on each Vue app) and the
 * middleware that puts each page's styles in its head. Each part renders inside the providers by
 * hand: init cannot tell the app's parts apart, so it prints the line.
 */
function planAstroVueInit(facts: InitFacts, astro: FrameworkFacts): Plan {
  const plan: Plan = { creates: [], edits: [], skips: [], manual: [], install: undefined }
  const { paths, hasProviders } = planVueThemeFiles(plan, facts, 'src/theme')
  if (hasProviders && hasOwnPlugins(plan, facts, paths.pluginsPath)) {
    if (hasOwnSetup(plan, facts, paths.setupPath)) {
      const app = { ...astro, readFile: facts.readFile, listFiles: () => [...astro.files] }
      const wiring = wireSetup(app, paths.setupPath)
      plan.edits.push(...wiring.edits)
      plan.manual.push(...wiring.manual.map(({ text }) => text))
    }
    const { config, configEdit } = readAstroConfig(plan, facts, astro.files)
    const vue = planAstroVue({ ...facts, files: astro.files }, config, paths)
    plan.creates.push(...vue.creates)
    for (const edit of vue.edits) {
      if (configEdit) configEdit.after = edit.after
      else plan.edits.push(edit)
    }
    plan.manual.push(...vue.manual)
    if (plan.creates.some((file) => file.path === paths.providersPath)) {
      plan.manual.push(
        `Each Vue part of a page is an app of its own: render what each one draws inside the providers, with import Providers from '${paths.providersPath}' and <Providers>...</Providers>.`
      )
    }
  } else {
    plan.manual.push(`Set up the theme by hand: ${VUE_DOCS}`)
  }
  if (!facts.hasDesignSystem) {
    plan.install = createInstallCommand(facts.packageManager, facts.version, VUE_PACKAGE)
  }
  return plan
}

/**
 * Sets up a Nuxt app: the Vue theme files in `app/theme` (`theme` in an app with no `app` folder), the
 * setup giving the engine the theme cookies, the Nuxt plugin that installs the app's Vue plugins,
 * Gild UI's module in the config (which runs the setup and puts each page's styles in its head) and
 * the providers in `app.vue`; and the Vue package, the core and the module.
 */
function planNuxtInit(facts: InitFacts, nuxt: NuxtFacts): Plan {
  const plan: Plan = { creates: [], edits: [], skips: [], manual: [], install: undefined }
  const base = findNuxtBase(nuxt.files)
  const { paths, hasProviders } = planVueThemeFiles(plan, facts, `${base}theme`, NUXT_SETUP_PLUGINS)
  if (hasProviders && hasOwnPlugins(plan, facts, paths.pluginsPath)) {
    planNuxtPlugin(plan, facts, `${base}plugins/gild.${facts.isTypeScript ? 'ts' : 'js'}`, paths)
    const setupPath = hasOwnSetup(plan, facts, paths.setupPath) ? paths.setupPath : undefined
    const wiring = planNuxtApp({ ...facts, files: nuxt.files }, base, setupPath)
    plan.edits.push(...wiring.edits)
    plan.manual.push(...wiring.manual)
  } else {
    plan.manual.push(`Set up the theme by hand: ${NUXT_DOCS}`)
  }
  const packages = [
    ...(facts.hasDesignSystem ? [] : [VUE_PACKAGE, CORE_PACKAGE]),
    ...(nuxt.hasModule ? [] : [NUXT_PACKAGE]),
  ]
  if (packages.length > 0) {
    plan.install = createAddCommand(facts.packageManager, facts.version, packages)
  }
  return plan
}

/** Plans the Nuxt plugin at `path` that installs the plugins module on each Vue app, never over the app's. */
function planNuxtPlugin(
  plan: Plan,
  facts: InitFacts,
  path: string,
  { pluginsPath }: { pluginsPath: string }
): void {
  const ownership = getOwnership(facts, path)
  if (ownership === 'missing') {
    const specifier = toImportSpecifier(path, pluginsPath, '')
    plan.creates.push({ path, content: createNuxtPluginSource(specifier) })
  } else if (ownership === 'theirs') {
    plan.skips.push({ path, reason: 'exists, and init did not write it' })
    plan.manual.push(
      `Install the app's Vue plugins on each Vue app Nuxt creates, in a plugin of app/plugins: installPlugins(nuxtApp.vueApp), with import { installPlugins } from '${toImportSpecifier(path, pluginsPath, '')}'.`
    )
  }
}

/**
 * Sets up a Vue app rendered in the browser: the Vue theme files in `src/theme` (`theme` in an app
 * with no `src`), and its entry - the setup module imported first, the plugins installed on the app
 * it creates - and the root component it creates the app with, inside the providers.
 */
function planVueSpaInit(facts: InitFacts, vueSpa: FrameworkFacts): Plan {
  const plan: Plan = { creates: [], edits: [], skips: [], manual: [], install: undefined }
  const { paths, hasProviders } = planVueThemeFiles(
    plan,
    facts,
    facts.hasSrcFolder ? 'src/theme' : 'theme'
  )
  if (hasProviders && hasOwnPlugins(plan, facts, paths.pluginsPath)) {
    const setupPath = hasOwnSetup(plan, facts, paths.setupPath) ? paths.setupPath : undefined
    const wiring = planVueSpaEntry({ ...facts, files: vueSpa.files }, { ...paths, setupPath })
    plan.edits.push(...wiring.edits)
    plan.manual.push(...wiring.manual)
  } else {
    plan.manual.push(`Set up the theme by hand: ${VUE_DOCS}`)
  }
  if (!facts.hasDesignSystem) {
    plan.install = createInstallCommand(facts.packageManager, facts.version, VUE_PACKAGE)
  }
  return plan
}

/**
 * Sets up an app of React Router in framework mode: the themes, the providers and the setup in
 * `app/theme`, and the root route (`app/root.tsx`), which renders the whole document - the setup
 * module imported before its other imports, `ThemeScript` in `<head>`, `suppressHydrationWarning`
 * on `<html>` and `<Providers>` around what `<body>` holds. React puts the styles in the head as it
 * renders the document, so the server entry is not changed.
 */
function planReactRouterInit(facts: InitFacts, reactRouter: FrameworkFacts): Plan {
  const plan: Plan = { creates: [], edits: [], skips: [], manual: [], install: undefined }
  const { paths, templates } = getThemeFiles(facts, 'app/theme')
  if (planThemeFiles(plan, facts, paths, templates)) {
    const setupPath = hasOwnSetup(plan, facts, paths.setupPath) ? paths.setupPath : undefined
    planReactRouterRoot(plan, facts, reactRouter.files, { ...paths, setupPath })
  } else {
    plan.manual.push(`Set up the theme by hand: ${SETUP_DOCS}`)
  }
  if (!facts.hasDesignSystem)
    plan.install = createInstallCommand(facts.packageManager, facts.version)
  return plan
}

/** Plans the edit of React Router's root route, or the lines to add by hand when init cannot make it. */
function planReactRouterRoot(
  plan: Plan,
  facts: InitFacts,
  files: readonly string[],
  { providersPath, setupPath }: { providersPath: string; setupPath: string | undefined }
): void {
  const root = files.find((path) => /^app\/root\.[jt]sx$/.test(path))
  const path = root ?? `app/root.${facts.isTypeScript ? 'tsx' : 'jsx'}`
  const source = root === undefined ? '' : facts.readFile(root)!
  const style = readExtensionStyle(source)
  const providers = toImportSpecifier(path, providersPath, style)
  const setup = setupPath && toImportSpecifier(path, setupPath, style)
  const options = { providers, scheme: facts.scheme, withRegistry: false }
  const edited = root === undefined ? undefined : editNextLayout(source, options)
  const after = edited !== undefined && setup ? addSetupImport(edited, setup) : edited
  const late = setup && root !== undefined && describeLateSetup(path, source, setup)
  if (late) plan.manual.push(late)
  if (after === undefined) {
    const found = describeUneditedDocument(path, root !== undefined, 'root route')
    const setupLines = setup ? `import '${setup}'\n` : ''
    plan.manual.push(
      `${found} In the root route, whose Layout renders the document${setup ? ', the import of the setup module first' : ''}:

${setupLines}${SCRIPT_IMPORT}
import { Providers } from '${providers}'

Put ${createThemeScript(facts.scheme)} in <head>, add suppressHydrationWarning to <html>, and wrap what <body> holds: <Providers>{children}</Providers>.`
    )
  } else if (after !== source) {
    plan.edits.push({ path, before: source, after })
  }
}

interface ThemePaths {
  themesPath: string
  providersPath: string
  setupPath: string
  style: ExtensionStyle
}

/** What init writes into the three files: the themes, and the providers and setup, given their import of the themes. */
interface ThemeTemplates {
  themes: string
  providers: (themesImport: string) => string
  setup: (themesImport: string) => string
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
  { themesPath, providersPath, setupPath, style }: ThemePaths,
  templates: ThemeTemplates
): boolean {
  const themes = getOwnership(facts, themesPath)
  const providers = getOwnership(facts, providersPath)
  const setup = getOwnership(facts, setupPath)

  if (themes === 'missing') {
    plan.creates.push({ path: themesPath, content: templates.themes })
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
    plan.creates.push({
      path: providersPath,
      content: templates.providers(toImportSpecifier(providersPath, themesPath, style)),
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
      content: templates.setup(toImportSpecifier(setupPath, themesPath, style)),
    })
  }
  if (setup === 'ours' && !isSetupRunOnImport(facts.readFile(setupPath)!)) {
    plan.manual.push(
      `${setupPath} was written by an earlier init, and only exports setup(): the entries call it below their imports, after the modules they import have run, so one that styles as it loads (StyleSheet.create at its top) makes setup() throw. init leaves it as it is. To move to the form it writes now, add setup() at the end of ${setupPath}, so that importing it configures the engine, and make its import the first import of each entry.`
    )
  }
  if (setup === 'ours' || plan.creates.some((file) => file.path === setupPath)) {
    planSideEffects(plan, facts, setupPath)
  }

  return providers === 'ours' || plan.creates.some((file) => file.path === providersPath)
}

/**
 * Tells the developer when the app's `"sideEffects"` would let a bundler drop the import that only
 * runs the setup module: `false`, or a list that does not name it. init never edits package.json
 * for it.
 */
function planSideEffects(plan: Plan, facts: InitFacts, setupPath: string): void {
  const text = facts.readFile('package.json')
  const sideEffects: unknown = text === undefined ? undefined : JSON.parse(text).sideEffects
  const listed = `"sideEffects": ["./${setupPath}"]`
  if (sideEffects === false) {
    plan.manual.push(
      `package.json says "sideEffects": false, so a bundler drops an import that only runs a module, as the entries import ${setupPath}: list it there instead, ${listed}.`
    )
  } else if (
    Array.isArray(sideEffects) &&
    !sideEffects.some((entry) => entry === setupPath || entry === `./${setupPath}`)
  ) {
    plan.manual.push(
      `package.json lists the modules that have side effects ("sideEffects"), and ${setupPath} is not named there, so a bundler may drop the import that runs it: add "./${setupPath}" to it, unless a pattern there matches it already.`
    )
  }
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
  const setup = setupPath && toImportSpecifier(path, setupPath, style)
  const after = wrapped !== null && setup ? addSetupImport(wrapped, setup) : wrapped
  const late = setup && describeLateSetup(path, source, setup)
  if (late) plan.manual.push(late)
  if (after === null) {
    const call = setup
      ? `, make import '${setup}' its first import, before any other (importing the setup module configures the engine before any module that styles)`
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
