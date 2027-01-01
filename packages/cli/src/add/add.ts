import { APP_PACKAGE, HYBRID_PACKAGE, VUE_PACKAGE } from '../designSystemPackage'
import { existsSync, realpathSync } from 'node:fs'
import { join, posix } from 'node:path'
import { applyPlans, type ApplyError } from '../apply/applyPlan'
import { nodeFileSystem, type FileSystem } from '../apply/fileSystem'
import {
  findUiConflict,
  getLibraryTitle,
  GROUP_JOBS,
  LIBRARIES,
  LIBRARY_NAMES,
  type Library,
  type Ui,
} from '../create/libraries'
import { getLibraryPackages } from '../create/versions'
import {
  detectPackageManager,
  getDependency,
  isNextApp,
  isNuxtApp,
  isReactRouterApp,
  isWorkspaceRoot,
  listAppFiles,
  readPackageJson,
  readText,
  type PackageJson,
} from '../detect/detect'
import { isApproved } from '../init'
import type { Io } from '../io'
import { formatPlan } from '../plan/formatPlan'
import { isPlanEmpty, type Plan } from '../plan/planInit'
import { isSetUpByInit } from '../templates/templates'
import { findCodeFolder, planAdd, type AddFacts } from './planAdd'
import { RECIPES } from './recipes'

export interface AddOptions {
  /** The library to add, as it was typed: `undefined` when none was. */
  name: string | undefined
  /** Applies without asking. */
  isConfirmed: boolean
  /** Prints the plan and exits. */
  isDryRun: boolean
  /** Prints one JSON object on stdout and no other text there; never asks. */
  isJson?: boolean
}

/** What a run did, as `--json` prints it. */
export interface AddReport {
  /** The library, once its name is known. */
  library: Library | null
  status: 'applied' | 'planned' | 'nothing' | 'rolledBack' | 'refused'
  files: { path: string; action: 'create' | 'edit' }[]
  skips: { path: string; reason: string }[]
  /** What is left to a person, with the lines to add. */
  manual: string[]
  /** The install's command line, or `null` when the app has every package. */
  install: string | null
  /** Whether the install ran and succeeded. */
  installed: boolean
  error?: { message: string }
}

const BIN = 'npx @gild-ui/cli'

const getTitle = getLibraryTitle

/** What the list of libraries says of a library of one UI only. */
const UI_NOTES: Readonly<Record<Ui, string>> = { react: ' (React)', vue: ' (Vue)' }

/** The libraries add takes, one a line, with what each does, and the UI of those of one only. */
export const formatLibraries = () =>
  LIBRARIES.map(({ name, label, uis }) => {
    const note = uis.length === 1 ? UI_NOTES[uis[0]] : ''
    return `  ${name.padEnd(16)} ${label}${note}\n`
  }).join('')

/**
 * Whether the app depends on Gild UI: the React package, the one of the web and React Native, or
 * the Vue package.
 */
const hasGildUi = (packageJson: PackageJson) =>
  [APP_PACKAGE, HYBRID_PACKAGE, VUE_PACKAGE].some((name) => getDependency(packageJson, name))

/** The UI of an app on Gild UI: Vue when it has the Vue package, else React. */
export const getAppUi = (packageJson: PackageJson): Ui =>
  getDependency(packageJson, VUE_PACKAGE) ? 'vue' : 'react'

interface App {
  root: string
  packageJson: PackageJson
  /** The app's folder from where add ran, when it ran in a workspace's root: `''` otherwise. */
  folder: string
}

/**
 * The app add works on from `cwd`: the folder itself, or - in a workspace's root that is not on
 * Gild UI itself - the one package in it that is. A string says why there is none.
 */
function findApp(cwd: string): App | string {
  const packageJson = readPackageJson(cwd)
  if (!packageJson) return "There is no package.json in this folder. Run add in your app's folder."
  if (hasGildUi(packageJson) || !isWorkspaceRoot(cwd, packageJson)) {
    return { root: cwd, packageJson, folder: '' }
  }
  const folders = listAppFiles(cwd)
    .filter((path) => path.endsWith('/package.json'))
    .map((path) => posix.dirname(path))
    .filter((folder) => hasGildUi(readPackageJson(join(cwd, folder))!))
  if (folders.length > 1) {
    return `This is a workspace's root with more than one app on Gild UI (${folders.join(', ')}). Run add in the one to add to, for example: cd ${folders[0]}`
  }
  if (folders.length === 0) return { root: cwd, packageJson, folder: '' }
  const root = join(cwd, folders[0])
  return { root, packageJson: readPackageJson(root)!, folder: folders[0] }
}

/** Why add refuses `library` in this app, or `undefined` when it can add it. */
function findRefusal(library: Library, { packageJson }: App): string | undefined {
  const appName = packageJson.name ?? 'this app'
  if (!hasGildUi(packageJson)) {
    return `add found no Gild UI in ${appName} (${APP_PACKAGE} in its package.json). Set Gild UI up first, then add the library: ${BIN} init`
  }
  const ui = getAppUi(packageJson)
  const uiConflict = findUiConflict([library], ui, appName)
  if (uiConflict) return `${uiConflict} add changes nothing.`
  const recipe = RECIPES[library]
  const title = getTitle(library)
  // Nuxt builds with Vite of its own, which the app does not list.
  const hasVite = Boolean(getDependency(packageJson, 'vite')) || isNuxtApp(packageJson)
  if (recipe.needsVite && !hasVite) {
    return `The mock API of ${title} is served by Vite's plugin (msw/vite) and turned on by VITE_MSW, and ${appName} does not build with Vite, so add changes nothing.`
  }
  if (recipe.needsReactPackage && !getDependency(packageJson, APP_PACKAGE)) {
    return `The form of ${title} is drawn with ${APP_PACKAGE}, which ${appName} does not have (it is on ${HYBRID_PACKAGE}), so add changes nothing.`
  }
  const { group } = LIBRARIES.find(({ name }) => name === library)!
  if (group === undefined) return undefined
  const other = LIBRARIES.find(
    ({ name, group: otherGroup }) =>
      otherGroup === group &&
      name !== library &&
      getDependency(packageJson, getLibraryPackages([name], ui).dependencies[0])
  )
  return other
    ? `${getTitle(other.name)} and ${title} both ${GROUP_JOBS[group]}, and ${appName} has ${getTitle(other.name)}: an app takes one of them, so add changes nothing.`
    : undefined
}

/**
 * init's file of `name` in the app's theme folder (`Providers`, `plugins`), by its path from its root:
 * the nearest to the root when there are more.
 */
function findThemeFile(root: string, files: readonly string[], name: string): string | undefined {
  const pattern = new RegExp(String.raw`(?:^|\/)theme\/${name}\.[cm]?[jt]s$`)
  return files
    .filter((path) => pattern.test(path))
    .filter((path) => isSetUpByInit(readText(join(root, path))!))
    .sort((a, b) => a.length - b.length)[0]
}

/** The code folder of an app with no theme of init: `src/`, React Router's `app/`, or its root. */
function findFallbackFolder(root: string, packageJson: PackageJson): string {
  if (existsSync(join(root, 'src'))) return 'src/'
  return isReactRouterApp(packageJson) ? 'app/' : ''
}

/** What add reads of the app for `library`. */
function collectFacts(library: Library, { root, packageJson }: App): AddFacts {
  const files = listAppFiles(root)
  const ui = getAppUi(packageJson)
  // A Vue app takes a library's plugin in init's plugins module, not in Providers.
  const providersPath = findThemeFile(root, files, ui === 'vue' ? 'plugins' : 'Providers')
  return {
    library,
    ui,
    isTypeScript: existsSync(join(root, 'tsconfig.json')),
    codeFolder: providersPath
      ? findCodeFolder(providersPath)
      : findFallbackFolder(root, packageJson),
    providersPath,
    packageJson,
    packageManager: detectPackageManager(root, packageJson),
    isNext: isNextApp(packageJson),
    isNuxt: isNuxtApp(packageJson),
    hasVitest: Boolean(getDependency(packageJson, 'vitest')),
    hasMswPlugin: files.some(
      (path) =>
        /^vite\.config\.[cm]?[jt]s$/.test(path) && readText(join(root, path))!.includes('msw/vite')
    ),
    readFile: (path) => readText(join(root, path)),
  }
}

/** The exit code of a run: see the command's help. A plan exits as the run that applies it would. */
function getExitCode({ status, error, manual }: AddReport): number {
  if (status === 'nothing') return 3
  if ((status !== 'applied' && status !== 'planned') || error) return 1
  return manual.length > 0 ? 2 : 0
}

/** The plan, as the report has it. */
function reportPlan(library: Library, plan: Plan): AddReport {
  const install = plan.install && [plan.install.command, ...plan.install.args].join(' ')
  return {
    library,
    status: 'planned',
    files: [
      ...plan.creates.map(({ path }) => ({ path, action: 'create' as const })),
      ...plan.edits.map(({ path }) => ({ path, action: 'edit' as const })),
    ],
    skips: plan.skips,
    manual: plan.manual,
    install: install ?? null,
    installed: false,
  }
}

/**
 * Adds one library to the app in `io.cwd`, an app already on Gild UI: checks, plans its recipe,
 * shows the plan, and applies it only after a yes - the files, each only where there is none, the
 * provider in init's Providers in their standard shape, then the install with the app's package
 * manager. With `--json` it prints the run as one JSON object and nothing else on stdout, and never
 * asks. Returns the exit code.
 */
export async function runAdd(
  options: AddOptions,
  io: Io,
  fileSystem: FileSystem = nodeFileSystem
): Promise<number> {
  // With --json what a person would read is not written: the one object is.
  const quiet: Io = options.isJson ? { ...io, write: () => {} } : io
  const report = await add(options, quiet, fileSystem)
  if (options.isJson) io.write(`${JSON.stringify(report)}\n`)
  return getExitCode(report)
}

async function add(options: AddOptions, io: Io, fileSystem: FileSystem): Promise<AddReport> {
  const refused: AddReport = {
    library: null,
    status: 'refused',
    files: [],
    skips: [],
    manual: [],
    install: null,
    installed: false,
  }
  const refuse = (message: string, text = `${message}\n`): AddReport => {
    io.write(text)
    return { ...refused, error: { message } }
  }
  const { name } = options
  const library = LIBRARY_NAMES.find((candidate) => candidate === name)
  if (library === undefined) {
    const message =
      name === undefined
        ? 'add takes the name of the library to add.'
        : `add has no library ${name}.`
    return refuse(message, `${message} It takes one of:\n${formatLibraries()}`)
  }
  const app = findApp(realpathSync(io.cwd))
  if (typeof app === 'string') return { ...refuse(app), library }
  const refusal = findRefusal(library, app)
  if (refusal) return { ...refuse(refusal), library }
  if (app.folder) io.write(`This is a workspace's root: add works on the app in ${app.folder}.\n\n`)

  const facts = collectFacts(library, app)
  const { plan, next } = planAdd(facts)
  const title = getTitle(library)
  const appName = app.packageJson.name ?? 'this app'
  const planned = reportPlan(library, plan)
  if (isPlanEmpty(plan)) {
    const leftovers = plan.skips.length + plan.manual.length > 0 ? `\n${formatPlan(plan)}` : ''
    io.write(`add has nothing to change: ${appName} has ${title} already.\n${leftovers}`)
    return { ...planned, status: 'nothing' }
  }
  io.write(`add will add ${title} to ${appName}:\n\n${formatPlan(plan)}\n`)
  const canAsk = io.isInteractive && !options.isJson
  const isPreviewOnly = options.isDryRun || (!canAsk && !options.isConfirmed)
  if (!(await isApproved(options, isPreviewOnly, io))) return planned

  const applied = applyAndInstall(
    plan,
    planned,
    { root: app.root, isJson: options.isJson },
    io,
    fileSystem
  )
  if (applied.error) return applied
  const steps = plan.manual.map((step) => `  - ${step}`).join('\n')
  const leftToYou = plan.manual.length > 0 ? `\nStill left to you:\n${steps}\n` : ''
  const nextLines = next.map((line) => `  - ${line}\n`).join('')
  io.write(`\nDone: ${title} is added.\n${leftToYou}\nNext:\n${nextLines}`)
  return applied
}

/**
 * Applies the plan in the app at `root` and runs its install: the report of the run, with the error
 * when either fails (the changes taken back, when they could be).
 */
function applyAndInstall(
  plan: Plan,
  planned: AddReport,
  { root, isJson }: { root: string; isJson: boolean | undefined },
  io: Io,
  fileSystem: FileSystem
): AddReport {
  try {
    applyPlans([plan], root, fileSystem, 'add')
  } catch (error) {
    const { message, isUndone } = error as ApplyError
    const outcome = isUndone
      ? 'Every change it made was taken back.'
      : 'It could not take back every change: check the files.'
    io.write(`add stopped: ${message}. ${outcome}\n`)
    const status = isUndone ? 'rolledBack' : 'applied'
    return { ...planned, status, error: { message: `${message}. ${outcome}` } }
  }
  const applied: AddReport = { ...planned, status: 'applied' }
  if (plan.install) {
    const { command, args, env } = plan.install
    io.write(`\nInstalling with ${command}:\n`)
    const result = io.run(command, args, { cwd: root, env, showOutput: !isJson })
    if (result.status !== 0) {
      io.write(
        `\nThe install failed. The files are written; install the packages yourself:\n  ${planned.install}\n`
      )
      return { ...applied, error: { message: `The install failed: ${planned.install}` } }
    }
    applied.installed = true
  }
  return applied
}
