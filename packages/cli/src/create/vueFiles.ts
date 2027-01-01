// The theme files of a Vue starter: the themes and the setup `init` writes too, the providers, and
// the plugins module with each library's plugin in it. Every Vue starter writes them in `src/theme`.
import { CORE_PACKAGE, VUE_PACKAGE } from '#src/designSystemPackage'
import { toDeclaredRange } from '#src/migrate/versions'
import { toImportSpecifier } from '#src/plan/importPath'
import {
  createSetupSource,
  createThemesSource,
  createVuePluginsSource,
  createVueProvidersSource,
  type SetupPlugin,
} from '#src/templates/templates'
import { LIBRARY_NAMES, VUE_PLUGINS } from './libraries'
import type { StarterFacts, StarterFile } from './starters'
import {
  getLibraryPackages,
  pickVersions,
  TYPESCRIPT_6_RANGE,
  VUE_TEST_PACKAGES,
  type Package,
} from './versions'

/**
 * The plugins module of a Vue app at `path`, its code folder `codeFolder`, with the plugin of each
 * of `libraries` that has one, in the order create offers them.
 */
export function createVuePluginsFile(
  { isTypeScript, libraries }: Pick<StarterFacts, 'isTypeScript' | 'libraries'>,
  path: string,
  codeFolder: string
): string {
  const plugins = LIBRARY_NAMES.filter((name) => libraries.includes(name)).flatMap((library) => {
    const plugin = VUE_PLUGINS[library]
    if (!plugin) return []
    const module = plugin.local ? `${codeFolder}${plugin.local.module}` : ''
    return [{ plugin, specifier: module && toImportSpecifier(path, module, '') }]
  })
  return createVuePluginsSource({ isTypeScript, plugins })
}

/**
 * The theme files every Vue starter writes in the `theme` folder of its code folder, `codeFolder`
 * (`src/`, or Nuxt's `app/`), the setup giving the engine `setupPlugins`.
 */
export function createVueThemeFiles(
  facts: StarterFacts,
  { codeFolder = 'src/', setupPlugins = [] }: VueThemeOptions = {}
): StarterFile[] {
  const { isTypeScript, scheme } = facts
  const x = isTypeScript ? 'ts' : 'js'
  const folder = `${codeFolder}theme`
  return [
    {
      path: `${folder}/themes.${x}`,
      content: createThemesSource({ isTypeScript, appPackage: VUE_PACKAGE }),
    },
    {
      path: `${folder}/setup.${x}`,
      content: createSetupSource({
        isTypeScript,
        themesImport: './themes',
        theme: `themes.${scheme}`,
        appPackage: VUE_PACKAGE,
        plugins: setupPlugins,
      }),
    },
    {
      path: `${folder}/Providers.vue`,
      content: createVueProvidersSource({ isTypeScript, scheme, themesImport: './themes' }),
    },
    {
      path: `${folder}/plugins.${x}`,
      content: createVuePluginsFile(facts, `${folder}/plugins.${x}`, codeFolder),
    },
  ]
}

/** Where a Vue starter writes its theme files, and the plugins of the engine its setup gives `configure`. */
interface VueThemeOptions {
  codeFolder?: string
  setupPlugins?: readonly SetupPlugin[]
}

/** What a Vue starter's package.json lists of its own: its scripts and its framework's packages. */
interface VueApp {
  scripts: Readonly<Record<string, string>>
  /** The script that typechecks it, in TypeScript: vue-tsc, when not given. */
  typecheck?: string
  /** The script that runs its tests: Vitest, when not given. */
  test?: string
  /** The packages of Gild UI it adds to the Vue package and the core, at their version. */
  gildPackages?: readonly string[]
  dependencies: readonly Package[]
  devDependencies: readonly Package[]
}

/**
 * The package.json of a Vue app: Gild UI's Vue package and the core, the libraries' packages (their
 * Vue bindings), Vitest with Vue Test Utils, and in TypeScript vue-tsc, on TypeScript 6, with a
 * `typecheck` script: vue-tsc reads TypeScript's own API, which TypeScript 7 has not.
 */
export function createVuePackageJson(
  { packageName, isTypeScript, libraries, version }: StarterFacts,
  { typecheck = 'vue-tsc --noEmit', test = 'vitest run', gildPackages = [], ...app }: VueApp
): string {
  const libraryPackages = getLibraryPackages(libraries, 'vue')
  const packageJson = {
    name: packageName,
    private: true,
    version: '0.0.0',
    type: 'module',
    scripts: {
      ...app.scripts,
      ...(isTypeScript ? { typecheck } : {}),
      test,
    },
    dependencies: {
      [VUE_PACKAGE]: toDeclaredRange(version),
      [CORE_PACKAGE]: toDeclaredRange(version),
      ...Object.fromEntries(gildPackages.map((name) => [name, toDeclaredRange(version)])),
      ...pickVersions([...libraryPackages.dependencies, ...app.dependencies]),
    },
    devDependencies: {
      ...pickVersions([
        ...app.devDependencies,
        ...libraryPackages.devDependencies,
        ...VUE_TEST_PACKAGES,
        ...(isTypeScript ? (['vue-tsc'] as const) : ([] as const)),
      ]),
      ...(isTypeScript ? { typescript: TYPESCRIPT_6_RANGE } : {}),
    },
  }
  return `${JSON.stringify(packageJson, null, 2)}\n`
}
