import { posix, join } from 'node:path'
import { VUE_PLUGINS, type Library, type Ui } from '../create/libraries'
import { findTemplatesRoot, readLayers, renderTemplate } from '../create/template/template'
import { getLibraryPackages, toRange, VERSIONS } from '../create/versions'
import type { PackageJson } from '../detect/detect'
import { readExtensionStyle, toImportSpecifier } from '../plan/importPath'
import type { InstallCommand, PackageManager, Plan } from '../plan/planInit'
import {
  addVuePlugin,
  getVuePluginImports,
  isSetUpByInit,
  type VuePlugin,
} from '../templates/templates'
import { RECIPES, type RecipeProvider } from './recipes'

/** What add reads of the app, worked out before anything is planned. */
export interface AddFacts {
  library: Library
  /** The UI of the app: a Vue app takes a library's plugin, not its provider. */
  ui: Ui
  isTypeScript: boolean
  /** The folder of the app's code, from its root, with its `/`: `src/`, `app/`, or `''`. */
  codeFolder: string
  /**
   * init's Providers (in a Vue app, its plugins module), by its path from the app's root, when the
   * app has them.
   */
  providersPath: string | undefined
  packageJson: PackageJson
  packageManager: PackageManager
  /** The app is built on Next.js, whose component with state is a client component. */
  isNext: boolean
  /**
   * The app is built on Nuxt, which builds with Vite: msw's recipe writes the plugin that starts it,
   * and its worker goes in `public/`.
   */
  isNuxt: boolean
  /** The app runs its tests with Vitest, so msw's recipe writes their setup. */
  hasVitest: boolean
  /** A `vite.config` of the app serves msw's worker already (`msw/vite`). */
  hasMswPlugin: boolean
  /** A file's content, by its path from the app's root, or `undefined` when there is none. */
  readFile: (path: string) => string | undefined
}

/** What add would do: init's plan, and the lines of what to do next once it is applied. */
export interface AddPlan {
  plan: Plan
  next: string[]
}

/**
 * The command that adds `specs` (`name@range`) with the app's package manager, running no scripts,
 * to its devDependencies when `isDev`.
 */
export function createLibraryAddCommand(
  { name, isYarnBerry }: PackageManager,
  specs: readonly string[],
  isDev: boolean
): InstallCommand {
  const dev = isDev ? [name === 'npm' || name === 'pnpm' ? '--save-dev' : '--dev'] : []
  if (name === 'yarn' && isYarnBerry) {
    return {
      command: 'yarn',
      args: ['add', ...dev, ...specs],
      env: { YARN_ENABLE_SCRIPTS: 'false' },
    }
  }
  const verb = name === 'npm' ? 'install' : 'add'
  return { command: name, args: [verb, ...dev, ...specs, '--ignore-scripts'], env: {} }
}

// The one place init's Providers name the app's tree: the last argument of a createElement call.
const CHILDREN = /\bchildren(?=\s*\))/g
const IMPORT_LINE = /^import .+ from ['"][^'"]+['"]$/

/**
 * Providers with `provider` wrapped around the app's tree, importing its names from `specifier`; or
 * `undefined` when they are not init's, in its standard shape: one place that passes `children` on,
 * after the imports.
 */
export function wrapProviders(
  source: string,
  provider: RecipeProvider,
  specifier: string
): string | undefined {
  const matches = [...source.matchAll(CHILDREN)]
  if (!isSetUpByInit(source) || matches.length !== 1) return undefined
  const { index } = matches[0]
  const wrapped = `${source.slice(0, index)}${provider.element}${source.slice(index + 'children'.length)}`
  const lines = wrapped.split('\n')
  const lastImport = lines.findLastIndex((line) => IMPORT_LINE.test(line))
  if (lastImport === -1) return undefined
  const imports = [provider.importLine, `import ${provider.local.names} from '${specifier}'`]
  lines.splice(lastImport + 1, 0, ...imports)
  return lines.join('\n')
}

/** The files the recipe of `facts.library` writes, by their path from the app's root. */
function renderRecipeFiles(facts: AddFacts, root: string): { path: string; content: string }[] {
  const folder = join(root, 'add', facts.isTypeScript ? 'ts' : 'js')
  const flags = new Set([
    facts.isTypeScript ? 'ts' : 'js',
    facts.ui,
    ...(facts.isNext ? ['next'] : []),
    ...(facts.isNuxt ? ['nuxt'] : []),
    ...(facts.hasVitest ? ['vitest'] : []),
  ])
  const files: { path: string; content: string }[] = []
  for (const [path, source] of readLayers(folder, [facts.library])) {
    const name = `add/${facts.library}/${path}`
    const content = renderTemplate(source, flags, { __CODE__: facts.codeFolder }, name)
    // A file of the app's code goes in its code folder; any other, as .env, in its root.
    const target = path.startsWith('src/') ? `${facts.codeFolder}${path.slice(4)}` : path
    if (content !== undefined) files.push({ path: target, content })
  }
  return files
}

/** The packages of the library the app has not, as the install names them. */
function planInstall(facts: AddFacts): InstallCommand | undefined {
  const { dependencies, devDependencies } = getLibraryPackages([facts.library], facts.ui)
  const isDev = dependencies.length === 0
  const missing = (isDev ? devDependencies : dependencies).filter(
    (name) => !facts.packageJson.dependencies?.[name] && !facts.packageJson.devDependencies?.[name]
  )
  if (missing.length === 0) return undefined
  const specs = missing.map((name) => `${name}@${toRange(VERSIONS[name])}`)
  return createLibraryAddCommand(facts.packageManager, specs, isDev)
}

/**
 * Why add leaves the module at `providersPath` to the developer: `missing` when there is none, its
 * shape when it is init's, or the module of the library when that is not the one add writes.
 */
function describeUneditable(
  {
    providersPath,
    modulePath,
    isModuleOurs,
  }: { providersPath: string | undefined; modulePath: string | undefined; isModuleOurs: boolean },
  missing: string
): string {
  if (providersPath === undefined) return missing
  if (isModuleOurs) return `${providersPath} is not the standard shape, so add leaves it as it is.`
  return `${modulePath} is not the file add writes, so add leaves ${providersPath} as it is.`
}

/**
 * Plans the provider in Providers: an edit of init's, in its standard shape, or the lines to add by
 * hand. Nothing when Providers have it already.
 */
function planProvider(
  plan: Plan,
  facts: AddFacts,
  provider: RecipeProvider,
  { modulePath, isModuleOurs }: { modulePath: string; isModuleOurs: boolean }
): void {
  const { providersPath } = facts
  const source = providersPath === undefined ? undefined : facts.readFile(providersPath)!
  const hasProvider = (quote: string) =>
    source?.includes(`from ${quote}${provider.package}${quote}`)
  if (hasProvider("'") || hasProvider('"')) return
  const style = readExtensionStyle(source ?? '')
  const specifier = providersPath && toImportSpecifier(providersPath, modulePath, style)
  const after =
    isModuleOurs && source !== undefined ? wrapProviders(source, provider, specifier!) : undefined
  if (after !== undefined) {
    plan.edits.push({ path: providersPath!, before: source!, after })
    return
  }
  const why = describeUneditable(
    { providersPath, modulePath, isModuleOurs },
    'add found no Providers of init (theme/Providers) to edit.'
  )
  plan.manual.push(
    `${why} Where the app renders its tree inside the providers:

${provider.importLine}
import ${provider.local.names} from '${specifier ?? modulePath.replace(/\.[jt]s$/, '')}'

and wrap the tree: ${provider.jsx}`
  )
}

/**
 * Plans the plugin in a Vue app's plugins module: an edit of init's, in its standard shape, or the
 * lines to add by hand. Nothing when the module installs it already.
 */
function planPlugin(
  plan: Plan,
  facts: AddFacts,
  plugin: VuePlugin,
  { modulePath, isModuleOurs }: { modulePath: string | undefined; isModuleOurs: boolean }
): void {
  const { providersPath } = facts
  const source = providersPath === undefined ? undefined : facts.readFile(providersPath)!
  const hasPlugin = (quote: string) => source?.includes(`from ${quote}${plugin.package}${quote}`)
  if (hasPlugin("'") || hasPlugin('"')) return
  // What the plugin reads (TanStack Query's client), from the module, or by its path when there is none.
  const local = modulePath ?? ''
  const specifier = providersPath
    ? toImportSpecifier(providersPath, local, readExtensionStyle(source!))
    : local.replace(/\.[jt]s$/, '')
  const after =
    isModuleOurs && source !== undefined ? addVuePlugin(source, plugin, specifier) : undefined
  if (after !== undefined) {
    plan.edits.push({ path: providersPath!, before: source!, after })
    return
  }
  const why = describeUneditable(
    { providersPath, modulePath, isModuleOurs },
    'add found no plugins module of init (theme/plugins) to edit.'
  )
  const imports = getVuePluginImports(plugin, specifier).join('\n')
  plan.manual.push(
    `${why} Where the app creates its Vue app (createApp, or the hook of its framework that is given it):

${imports}

and install it: ${plugin.use}`
  )
}

/** The lines msw's recipe leaves to the developer: its plugin, its start and its tests. */
function planMswSteps(plan: Plan, facts: AddFacts, files: readonly { path: string }[]): void {
  const { codeFolder, isTypeScript } = facts
  if (facts.isNuxt) {
    // Nuxt serves public/ from the root of the site, where the browser registers the worker, and
    // the recipe's plugin starts the mock API.
    plan.manual.push(
      "Copy the mock API's worker into public/, which Nuxt serves: npx msw init public --save, or msw init public --no-save && first in the dev and build scripts."
    )
  } else if (!facts.hasMswPlugin) {
    plan.manual.push(
      "Serve the mock API's worker from Vite: in vite.config, import { msw } from 'msw/vite' and add msw({ mode: 'worker-only' }) to plugins."
    )
  }
  const where =
    facts.ui === 'vue'
      ? "vike-vue's +onBeforeRenderClient, or the root of a Vue app (src/main)"
      : "the root of a Vite app (src/main), Vike's +onRenderClient or +client, or React Router's app/entry.client"
  if (!facts.isNuxt) {
    plan.manual.push(
      `Start the mock API before the app renders in the browser: await startMocks(), of ${codeFolder}mocks/start, in the code that renders it there - ${where}.`
    )
  }
  const setupTests = `${codeFolder}mocks/setupTests.${isTypeScript ? 'ts' : 'js'}`
  if (files.some((file) => file.path === setupTests)) {
    plan.manual.push(
      `Let the tests use the mock API: add './${setupTests}' to test.setupFiles in vitest.config.`
    )
  }
}

/**
 * Works out what add does for `facts.library`, reading files through `facts.readFile` and writing
 * nothing: the recipe's files, each only where there is none; the provider in Providers; the
 * install of what the app lacks; and what is left to do by hand.
 */
export function planAdd(facts: AddFacts, templatesRoot = findTemplatesRoot()): AddPlan {
  const plan: Plan = { creates: [], edits: [], skips: [], manual: [], install: undefined }
  const recipe = RECIPES[facts.library]
  const files = renderRecipeFiles(facts, templatesRoot)
  const theirs = new Set<string>()
  for (const file of files) {
    const existing = facts.readFile(file.path)
    if (existing === undefined) {
      plan.creates.push(file)
    } else if (file.path === '.env') {
      // .env holds the app's own settings too: it needs only the line.
      if (!/^VITE_MSW=/m.test(existing)) {
        plan.manual.push('Add VITE_MSW=true to .env: the mock API answers while it is true.')
      }
    } else if (existing !== file.content) {
      theirs.add(file.path)
      plan.skips.push({ path: file.path, reason: 'exists, and add leaves it as it is' })
    }
  }
  const x = facts.isTypeScript ? 'ts' : 'js'
  const plugin = facts.ui === 'vue' ? VUE_PLUGINS[facts.library] : undefined
  if (plugin) {
    const modulePath = plugin.local && `${facts.codeFolder}${plugin.local.module}.${x}`
    const isModuleOurs = modulePath === undefined || !theirs.has(modulePath)
    planPlugin(plan, facts, plugin, { modulePath, isModuleOurs })
  } else if (recipe.provider && facts.ui === 'react') {
    const modulePath = `${facts.codeFolder}${recipe.provider.local.module}.${x}`
    planProvider(plan, facts, recipe.provider, {
      modulePath,
      isModuleOurs: !theirs.has(modulePath),
    })
  }
  if (facts.library === 'msw') planMswSteps(plan, facts, files)
  plan.install = planInstall(facts)
  return { plan, next: recipe.next(facts.codeFolder, x, facts.ui) }
}

/** The folder of the app's code, from the path of init's Providers (`src/theme/Providers.ts`). */
export function findCodeFolder(providersPath: string): string {
  const folder = posix.dirname(posix.dirname(providersPath))
  return folder === '.' ? '' : `${folder}/`
}
