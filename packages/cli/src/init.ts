import {
  APP_PACKAGE,
  APP_PACKAGE_VERSION,
  HYBRID_PACKAGE,
  HYBRID_REACT_RANGE,
  NEXT_PACKAGE,
  NEXT_RANGE,
  NUXT_PACKAGE,
  NUXT_RANGE,
  VUE_PACKAGE,
  VUE_RANGE,
} from './designSystemPackage'
import { existsSync, realpathSync } from 'node:fs'
import { join } from 'node:path'
import { applyPlan, type ApplyError } from './apply/applyPlan'
import { nodeFileSystem, type FileSystem } from './apply/fileSystem'
import { AGENT_STEPS, FONTS_STEP, SETUP_DOCS } from './closing'
import {
  detectPackageManager,
  findFramework,
  findPackageFolder,
  findPackageVersion,
  findReactVersion,
  findRootFiles,
  findUnsupportedFramework,
  getDependency,
  isFrameworkApp,
  isHybridApp,
  isNextApp,
  isVikeApp,
  isNuxtApp,
  isVueApp,
  isWorkspaceRoot,
  listAppFiles,
  needsParcelPackageExports,
  readPackageJson,
  readText,
  satisfiesRange,
  type PackageJson,
} from './detect/detect'
import type { Io } from './io'
import { formatPlan } from './plan/formatPlan'
import { isPlanEmpty, planInit, type InitFacts, type Plan } from './plan/planInit'
import { compareVersions } from './migrate/versions'
import { findNextBase } from './plan/setupWiring'
import { fetchVersions, resolveTag, type ReadVersions } from './registry'
import type { Scheme } from './templates/templates'

export interface InitOptions {
  /** Applies without asking. */
  isConfirmed: boolean
  /** Prints the plan and exits. */
  isDryRun: boolean
  scheme: Scheme | undefined
  /**
   * The Gild UI version to install (`--tag`): a dist-tag, `alpha` or `rc`, or a version. The one
   * the command line was released next to when not given.
   */
  tag?: string
}

function formatClosing({ creates, manual }: Plan, appPackage: string): string {
  const themes = creates.find((file) => /\/themes\.[jt]s$/.test(file.path))
  const themesStep = themes ? `\n  - Make the themes your own in ${themes.path}.` : ''
  const steps = manual.map((step) => `  - ${step}`).join('\n')
  const leftToYou = manual.length > 0 ? `\nStill left to you:\n${steps}\n` : ''
  return `Done: Gild UI is set up.
${leftToYou}
Next:
  - Use a component: import { Button } from '${appPackage}/Button'${themesStep}
${FONTS_STEP}

${AGENT_STEPS}`
}

const HYBRID_DOCS = 'https://gild-ui.soroush.design/react-hybrid/'

/**
 * Why init refuses an app of Next.js, or `undefined` when it can set it up: it sets up the App Router
 * (an `app` folder, or `src/app`), on a Next.js the registry supports.
 */
function findNextRefusal(
  root: string,
  packageJson: PackageJson,
  files: readonly string[]
): string | undefined {
  const base = findNextBase(files)
  if (!files.some((path) => path.startsWith(`${base}app/`))) {
    return `This looks like a Next.js app with the Pages Router only. init sets up the App Router (an app folder), so it changes nothing here. To set it up by hand, see ${SETUP_DOCS}`
  }
  const version = findPackageVersion(root, packageJson, 'next')
  if (version && !satisfiesRange(version, NEXT_RANGE)) {
    return `This app has Next.js ${version}, and ${NEXT_PACKAGE} needs Next.js ${NEXT_RANGE}. init changes nothing, and never upgrades Next.js.`
  }
  return undefined
}

// The oldest version of each framework init sets up, by its package: Vike runs
// +onCreateGlobalContext from 0.4.229 on, vike-react calls +headHtmlEnd from 0.6.11 on, and
// vike-vue from 0.9.5 on, and React Router's framework mode is that of 7.
const FRAMEWORK_MINIMUMS: [string, string, string][] = [
  ['vike', 'Vike', '0.4.229'],
  ['vike-react', 'vike-react', '0.6.11'],
  ['vike-vue', 'vike-vue', '0.9.5'],
  ['@react-router/dev', 'React Router', '7.0.0'],
]

/**
 * Why init refuses the version of the app's framework, or `undefined` when it is one init sets up. A
 * version it cannot read, such as a tag, is taken for a recent one.
 */
function findFrameworkVersionRefusal(root: string, packageJson: PackageJson): string | undefined {
  for (const [name, label, minimum] of FRAMEWORK_MINIMUMS) {
    const version = getDependency(packageJson, name) && findPackageVersion(root, packageJson, name)
    if (version && compareVersions(version, minimum) < 0) {
      return `This app has ${label} ${version}, and init sets up ${label} ${minimum} or later. init changes nothing, and never upgrades ${label}.`
    }
  }
  return undefined
}

const VUE_DOCS = 'https://gild-ui.soroush.design/vue/'

/**
 * Why init refuses a Vue app, or `undefined` when it can set it up: one rendered in the browser (no
 * framework), an app of Vike that renders with vike-vue, an Astro app with @astrojs/vue or a Nuxt app
 * on a Nuxt the module supports, on a Vue the Vue package supports.
 */
function findVueRefusal(root: string, packageJson: PackageJson): string | undefined {
  const framework = findFramework(packageJson)?.[1]
  const isVikeVue = isVikeApp(packageJson) && Boolean(getDependency(packageJson, 'vike-vue'))
  const isAstroVue = framework === 'Astro' && Boolean(getDependency(packageJson, '@astrojs/vue'))
  const isNuxt = isNuxtApp(packageJson)
  if (framework && !isVikeVue && !isAstroVue && !isNuxt) {
    return `This looks like a Vue app of ${framework}. init sets up Vue apps rendered in the browser, Vue apps of Vike that render with vike-vue, Astro apps with @astrojs/vue and Nuxt apps, so it changes nothing here. To set it up by hand, see ${VUE_DOCS}`
  }
  const version = findPackageVersion(root, packageJson, 'vue')
  if (version && !satisfiesRange(version, VUE_RANGE)) {
    return `This app has Vue ${version}, and ${VUE_PACKAGE} needs Vue ${VUE_RANGE}. init changes nothing, and never upgrades Vue.`
  }
  const nuxtVersion = isNuxt && findPackageVersion(root, packageJson, 'nuxt')
  if (nuxtVersion && !satisfiesRange(nuxtVersion, NUXT_RANGE)) {
    return `This app has Nuxt ${nuxtVersion}, and ${NUXT_PACKAGE} needs Nuxt ${NUXT_RANGE}. init changes nothing, and never upgrades Nuxt.`
  }
  return findFrameworkVersionRefusal(root, packageJson)
}

/**
 * Why init refuses this app, or `undefined` when it can set it up. An app of React Native that runs on
 * the web too (`isHybrid`) is checked against the React range of the hybrid package, and an app of
 * Next.js (`nextFiles`, its files) against what the registry needs; Vike, vike-react and React Router
 * against the oldest versions init sets up.
 */
function findRefusal(
  root: string,
  packageJson: PackageJson,
  reactRange: string,
  isHybrid: boolean,
  nextFiles: readonly string[] | undefined
): string | undefined {
  if (isVueApp(packageJson)) return findVueRefusal(root, packageJson)
  const framework = isHybrid ? undefined : findUnsupportedFramework(packageJson)
  if (framework === 'Expo' || framework === 'React Native') {
    return `This looks like a ${framework} app with no web build. init sets up an app of React Native that runs on the web too (react-dom in its dependencies) with ${HYBRID_PACKAGE}, so it changes nothing here. To set it up by hand, see ${HYBRID_DOCS}`
  }
  if (framework) {
    return `This looks like a ${framework} app. init sets up client-rendered React apps, and apps of Next.js, Vike and React Router, so it changes nothing here. To set it up by hand, see ${SETUP_DOCS}`
  }
  const reactVersion = findReactVersion(root, packageJson)
  if (!reactVersion) {
    return 'init found no React in this app. Add react and react-dom first.'
  }
  if (!satisfiesRange(reactVersion, reactRange)) {
    return `This app has React ${reactVersion}, and Gild UI needs React ${reactRange}. init changes nothing, and never upgrades React.`
  }
  return (
    findFrameworkVersionRefusal(root, packageJson) ??
    (nextFiles && findNextRefusal(root, packageJson, nextFiles))
  )
}

interface App {
  root: string
  packageJson: PackageJson
  /** The files in the app that start it, by their path from its folder. */
  rootCandidates: string[]
  /** The app's folder from where init ran, when init ran in a workspace's root: `''` otherwise. */
  folder: string
}

/**
 * The app init sets up from `cwd`: the folder itself, or - in a workspace's root - the one package
 * in it that starts an app. A string says why there is none. A file in a nested package is never
 * taken for the app's own.
 */
function findApp(cwd: string): App | string {
  const packageJson = readPackageJson(cwd)
  if (!packageJson) return "There is no package.json in this folder. Run init in your app's folder."
  // An app of Next.js, Vike or React Router starts in its framework's entries, not in a root file.
  if (isFrameworkApp(packageJson)) return { root: cwd, packageJson, rootCandidates: [], folder: '' }
  const rootFilesByFolder = new Map<string, string[]>()
  for (const path of findRootFiles(cwd)) {
    const folder = findPackageFolder(cwd, path)
    rootFilesByFolder.set(folder, [...(rootFilesByFolder.get(folder) ?? []), path])
  }
  if (!isWorkspaceRoot(cwd, packageJson)) {
    return { root: cwd, packageJson, rootCandidates: rootFilesByFolder.get('') ?? [], folder: '' }
  }
  const folders = [...rootFilesByFolder.keys()]
  if (folders.length === 0) {
    return "This is a workspace's root, and init found no app in it that calls createRoot(...).render( or ReactDOM.render(. Run init in your app's folder."
  }
  if (folders.length > 1) {
    const names = folders.map((folder) => folder || '.').join(', ')
    return `This is a workspace's root with more than one app (${names}). Run init in the one to set up, for example: cd ${folders.find(Boolean)}`
  }
  const [folder] = folders
  const root = join(cwd, folder)
  const rootCandidates = rootFilesByFolder
    .get(folder)!
    .map((path) => (folder ? path.slice(folder.length + 1) : path))
  return { root, packageJson: readPackageJson(root)!, rootCandidates, folder }
}

/** Asks for the default color scheme, starting on light. */
export async function askScheme(io: Io): Promise<Scheme> {
  const choices = [
    { value: 'light', label: 'light' },
    { value: 'dark', label: 'dark' },
  ]
  return (await io.select('Default color scheme', choices)) as Scheme
}

function collectFacts(
  app: App,
  scheme: Scheme | undefined,
  version: string,
  isHybrid: boolean,
  frameworkFiles: readonly string[] | undefined
): InitFacts {
  const { root, packageJson, rootCandidates } = app
  if (frameworkFiles && isNextApp(packageJson)) {
    return {
      isTypeScript: existsSync(join(root, 'tsconfig.json')),
      hasSrcFolder: findNextBase(frameworkFiles) === 'src/',
      root: undefined,
      rootCandidates: [],
      hasDesignSystem: Boolean(getDependency(packageJson, APP_PACKAGE)),
      needsParcelPackageExports: false,
      packageManager: detectPackageManager(root, packageJson),
      version,
      scheme: scheme ?? 'light',
      readFile: (path) => readText(join(root, path)),
      next: {
        packageJson,
        files: frameworkFiles,
        hasRegistry: Boolean(getDependency(packageJson, NEXT_PACKAGE)),
      },
    }
  }
  if (frameworkFiles) {
    // An app of Vike, or of React Router in framework mode.
    const files = frameworkFiles
    const appPackage = isVueApp(packageJson) ? VUE_PACKAGE : APP_PACKAGE
    return {
      isTypeScript: existsSync(join(root, 'tsconfig.json')),
      hasSrcFolder: files.some((path) => path.startsWith('src/')),
      root: undefined,
      rootCandidates: [],
      hasDesignSystem: Boolean(getDependency(packageJson, appPackage)),
      needsParcelPackageExports: false,
      packageManager: detectPackageManager(root, packageJson),
      version,
      scheme: scheme ?? 'light',
      readFile: (path) => readText(join(root, path)),
      ...(isVikeApp(packageJson)
        ? {
            vike: {
              packageJson,
              files,
              hasVikeReact: Boolean(getDependency(packageJson, 'vike-react')),
              hasVikeVue: isVueApp(packageJson),
            },
          }
        : { reactRouter: { packageJson, files } }),
    }
  }
  if (isVueApp(packageJson)) {
    // A Vue app rendered in the browser, whose entry calls createApp, an Astro app of Vue parts, or a
    // Nuxt app.
    const files = listAppFiles(root)
    const isAstro = findFramework(packageJson)?.[0] === 'astro'
    const hasModule = Boolean(getDependency(packageJson, NUXT_PACKAGE))
    return {
      isTypeScript: existsSync(join(root, 'tsconfig.json')),
      hasSrcFolder: existsSync(join(root, 'src')),
      root: undefined,
      rootCandidates: [],
      hasDesignSystem: Boolean(getDependency(packageJson, VUE_PACKAGE)),
      needsParcelPackageExports: false,
      packageManager: detectPackageManager(root, packageJson),
      version,
      scheme: scheme ?? 'light',
      readFile: (path) => readText(join(root, path)),
      ...findVueFramework(packageJson, files, isAstro, hasModule),
    }
  }
  if (isHybrid) {
    return {
      isTypeScript: existsSync(join(root, 'tsconfig.json')),
      hasSrcFolder: existsSync(join(root, 'src')),
      root: undefined,
      rootCandidates: [],
      hasDesignSystem: Boolean(getDependency(packageJson, HYBRID_PACKAGE)),
      needsParcelPackageExports: false,
      packageManager: detectPackageManager(root, packageJson),
      version,
      scheme: scheme ?? 'light',
      readFile: (path) => readText(join(root, path)),
      hybrid: { hasSvg: Boolean(getDependency(packageJson, 'react-native-svg')) },
    }
  }
  const rootPath = rootCandidates.length === 1 ? rootCandidates[0] : undefined
  return {
    isTypeScript: rootPath ? /\.m?tsx?$/.test(rootPath) : existsSync(join(root, 'tsconfig.json')),
    hasSrcFolder: existsSync(join(root, 'src')),
    root: rootPath ? { path: rootPath, source: readText(join(root, rootPath))! } : undefined,
    rootCandidates,
    hasDesignSystem: Boolean(getDependency(packageJson, APP_PACKAGE)),
    needsParcelPackageExports: needsParcelPackageExports(packageJson),
    packageManager: detectPackageManager(root, packageJson),
    version,
    scheme: scheme ?? 'light',
    readFile: (path) => readText(join(root, path)),
  }
}

/** What init reads of a Vue app that starts in no framework's entries of React: Nuxt's, Astro's, or its own. */
function findVueFramework(
  packageJson: PackageJson,
  files: readonly string[],
  isAstro: boolean,
  hasModule: boolean
): Pick<InitFacts, 'nuxt' | 'astroVue' | 'vueSpa'> {
  if (isNuxtApp(packageJson)) return { nuxt: { packageJson, files, hasModule } }
  return isAstro ? { astroVue: { packageJson, files } } : { vueSpa: { packageJson, files } }
}

/** Plans, asking for the default scheme first when init creates the providers and may ask. */
async function planWithScheme(facts: InitFacts, canAsk: boolean, io: Io): Promise<Plan> {
  const plan = planInit(facts)
  const createsProviders = plan.creates.some((file) =>
    /\/Providers\.(?:[jt]s|vue)$/.test(file.path)
  )
  return createsProviders && canAsk ? planInit({ ...facts, scheme: await askScheme(io) }) : plan
}

/** Whether to apply the plan: never on a dry run or with no terminal, else on --yes or a yes. */
export async function isApproved(
  options: Pick<InitOptions, 'isConfirmed' | 'isDryRun'>,
  isPreviewOnly: boolean,
  io: Io
): Promise<boolean> {
  if (options.isDryRun) {
    io.write('Dry run: nothing was changed.\n')
    return false
  }
  if (isPreviewOnly) {
    io.write('Preview only: there is no terminal to answer in. Run again with --yes to apply.\n')
    return false
  }
  if (options.isConfirmed) return true
  const isYes = /^y(es)?$/i.test((await io.ask('Apply these changes? (y/N) ')).trim())
  if (!isYes) io.write('Nothing was changed.\n')
  return isYes
}

/** Writes the plan, then installs `appPackage`. Returns the exit code. */
function applyAndInstall(
  plan: Plan,
  appPackage: string,
  root: string,
  io: Io,
  fileSystem: FileSystem
): number {
  try {
    applyPlan(plan, root, fileSystem)
  } catch (error) {
    const { message, isUndone } = error as ApplyError
    const outcome = isUndone
      ? 'Every change it made was taken back.'
      : 'It could not take back every change: check the files.'
    io.write(`init stopped: ${message}. ${outcome}\n`)
    return 1
  }
  if (plan.install) {
    const { command, args, env } = plan.install
    io.write(`\nInstalling with ${command}:\n`)
    if (io.run(command, args, { cwd: root, env, showOutput: true }).status !== 0) {
      const commandLine = [command, ...args].join(' ')
      io.write(
        `\nThe install failed. The files are written; install the package yourself:\n  ${commandLine}\n`
      )
      return 1
    }
  }
  io.write(formatClosing(plan, appPackage))
  return 0
}

/** The package init installs: the hybrid one for a hybrid app, Vue's for a Vue app, else React's. */
function findAppPackage(packageJson: PackageJson, isHybrid: boolean): string {
  if (isHybrid) return HYBRID_PACKAGE
  return isVueApp(packageJson) ? VUE_PACKAGE : APP_PACKAGE
}

/** The version init installs: this release's, or the one `tag` names, read through `readVersions`. */
async function resolveRelease(
  tag: string | undefined,
  readVersions: ReadVersions
): Promise<{ version: string } | { refusal: string }> {
  if (tag === undefined) return { version: APP_PACKAGE_VERSION }
  return resolveTag(tag, 'init', readVersions)
}

/**
 * Sets up Gild UI in the app in `io.cwd`: checks, plans, shows the plan, and applies it
 * only after a yes. It installs `@gild-ui/react` and `@gild-ui/core`; `designSystem` is
 * the React package, whose peer range for React the app is checked against. An app of React Native
 * that runs on the web too gets `@gild-ui/react-hybrid` instead, checked against its range. With
 * `--tag`, the version is read from the registry through `readVersions` before anything is planned.
 * Returns the exit code.
 */
export async function runInit(
  options: InitOptions,
  io: Io,
  designSystem: PackageJson,
  fileSystem: FileSystem = nodeFileSystem,
  readVersions: ReadVersions = fetchVersions
): Promise<number> {
  const app = findApp(realpathSync(io.cwd))
  if (typeof app === 'string') {
    io.write(`${app}\n`)
    return 1
  }
  const { root, packageJson, folder } = app
  if (folder) io.write(`This is a workspace's root: init sets up the app in ${folder}.\n\n`)
  const isHybrid = isHybridApp(packageJson)
  const appPackage = findAppPackage(packageJson, isHybrid)
  const reactRange = isHybrid ? HYBRID_REACT_RANGE : designSystem.peerDependencies!.react
  const frameworkFiles = isFrameworkApp(packageJson) ? listAppFiles(root) : undefined
  const nextFiles = isNextApp(packageJson) ? frameworkFiles : undefined
  const refusal = findRefusal(root, packageJson, reactRange, isHybrid, nextFiles)
  if (refusal) {
    io.write(`${refusal}\n`)
    return 1
  }
  const release = await resolveRelease(options.tag, readVersions)
  if ('refusal' in release) {
    io.write(`${release.refusal}\n`)
    return 1
  }
  const isPreviewOnly = options.isDryRun || (!io.isInteractive && !options.isConfirmed)

  const facts = collectFacts(app, options.scheme, release.version, isHybrid, frameworkFiles)
  const canAsk = !options.scheme && !isPreviewOnly && !options.isConfirmed
  const plan = await planWithScheme(facts, canAsk, io)

  if (isPlanEmpty(plan)) {
    const leftovers = plan.skips.length + plan.manual.length > 0 ? `\n${formatPlan(plan)}` : ''
    io.write(`Gild UI is already set up here: init has nothing to change.\n${leftovers}`)
    return 0
  }
  const appName = packageJson.name ?? 'this app'
  io.write(`init will set up ${appPackage} in ${appName}:\n\n${formatPlan(plan)}\n`)
  if (!(await isApproved(options, isPreviewOnly, io))) return 0
  return applyAndInstall(plan, appPackage, root, io, fileSystem)
}
