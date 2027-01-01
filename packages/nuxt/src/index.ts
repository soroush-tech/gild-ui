// The Nuxt module of Gild UI: the engine's module, `@umber-style/nuxt`, which Nuxt installs after this one
// as a dependency of it, set up from the options under the key `gild` of the config. Its compiler is told
// that the setup comes through Gild UI's packages. It runs while Nuxt builds the app, never in a page.
import { existsSync, statSync } from 'node:fs'
import { defineNuxtModule, resolvePath } from '@nuxt/kit'
import type { ModuleOptions as EngineOptions, ThemeScriptOptions } from '@umber-style/nuxt'
import type { NuxtModule } from 'nuxt/schema'

/** The options of the module, under the key `gild` of the Nuxt config. */
export interface ModuleOptions {
  /** The file of the app that calls `configure` of `@gild-ui/vue/engine`, such as `~/gild.ts`. It has to be given. */
  setup?: string
  /**
   * The options of the theme script, `names` and `defaultTheme`: the module writes the script of the theme and
   * the attribute of `<html>` into each page, with the choices of the theme cookies. Default `false`: it writes
   * neither.
   */
  themeScript?: ThemeScriptOptions | false
  /**
   * Writes the static styles of the app's own styled components to CSS files at build time, with `compiled()`
   * of `@gild-ui/vite-vue/runtime` in the plugins of `configure`. `packages` names the installed packages,
   * besides Gild UI's, through which `configure` or `compiled` comes. Default `false`.
   */
  compile?: boolean | { packages?: readonly string[] }
}

export type { ThemeScriptOptions }

const NAME = '@gild-ui/nuxt'

/** The engine's module, which does the work. */
const ENGINE_MODULE = '@umber-style/nuxt'

/** The packages of Gild UI, through which the setup reaches the engine: `compiled` and `configure`. */
const OWN_PACKAGES = ['@gild-ui/*']

/** Throws, naming the option of this module, when `setup` is missing or names no file. */
async function checkSetupFile(setup: string | undefined): Promise<string> {
  if (!setup) {
    throw new Error(
      `${NAME}: the option gild.setup is missing. Name the file of the app that calls configure(), as in gild: { setup: '~/gild.ts' }.`
    )
  }
  const file = await resolvePath(setup)
  if (!existsSync(file) || !statSync(file).isFile()) {
    throw new Error(
      `${NAME}: the option gild.setup names "${setup}", and there is no file ${file}.`
    )
  }
  return setup
}

/** The option `compile` of the engine's module: Gild UI's packages first, then the app's. */
function compileOf(compile: ModuleOptions['compile']) {
  if (!compile) return false
  const packages = typeof compile === 'object' ? (compile.packages ?? []) : []
  return { packages: [...OWN_PACKAGES, ...packages] }
}

/** The Nuxt module. The default export of the package, which Nuxt loads by its name. */
const gildModule: NuxtModule<ModuleOptions> = defineNuxtModule<ModuleOptions>({
  meta: { name: NAME, configKey: 'gild' },
  defaults: { themeScript: false, compile: false },
  // Installed after this module, which gives it its options first.
  moduleDependencies: { [ENGINE_MODULE]: {} },
  async setup({ setup, themeScript, compile }, nuxt) {
    const umber = {
      setup: await checkSetupFile(setup),
      themeScript,
      compile: compileOf(compile),
    } satisfies EngineOptions
    // Under the key of the engine's module, which reads it when Nuxt installs it. Nuxt types that key in the
    // app alone, from the modules it installs, so the options of a module do not name it.
    Object.assign(nuxt.options, { umber })
  },
})

export default gildModule
