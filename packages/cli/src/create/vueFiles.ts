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

/** The theme files every Vue starter writes in `src/theme`. */
export function createVueThemeFiles(facts: StarterFacts): StarterFile[] {
  const { isTypeScript, scheme } = facts
  const x = isTypeScript ? 'ts' : 'js'
  return [
    {
      path: `src/theme/themes.${x}`,
      content: createThemesSource({ isTypeScript, appPackage: VUE_PACKAGE }),
    },
    {
      path: `src/theme/setup.${x}`,
      content: createSetupSource({
        isTypeScript,
        themesImport: './themes',
        theme: `themes.${scheme}`,
        appPackage: VUE_PACKAGE,
      }),
    },
    {
      path: 'src/theme/Providers.vue',
      content: createVueProvidersSource({ isTypeScript, scheme, themesImport: './themes' }),
    },
    {
      path: `src/theme/plugins.${x}`,
      content: createVuePluginsFile(facts, `src/theme/plugins.${x}`, 'src/'),
    },
  ]
}

/** What a Vue starter's package.json lists of its own: its scripts and its framework's packages. */
interface VueApp {
  scripts: Readonly<Record<string, string>>
  /** The script that typechecks it, in TypeScript: vue-tsc, when not given. */
  typecheck?: string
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
  { typecheck = 'vue-tsc --noEmit', ...app }: VueApp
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
      test: 'vitest run',
    },
    dependencies: {
      [VUE_PACKAGE]: toDeclaredRange(version),
      [CORE_PACKAGE]: toDeclaredRange(version),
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
