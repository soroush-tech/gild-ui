// The Nuxt starter: a Vue app on Gild UI, every page rendered on a server, with Gild UI's Nuxt module.
// Its files are the templates in templates/nuxt/ (see templates/templates.md); this module adds what
// is computed: package.json, from the libraries picked, the theme files of a Vue app (`../vueFiles`)
// in Nuxt's code folder, `app/`, and the Nuxt plugin that installs the app's Vue plugins, which
// `init` writes too.
import { NUXT_PACKAGE } from '#src/designSystemPackage'
import { createNuxtPluginSource, NUXT_SETUP_PLUGINS } from '#src/templates/templates'
import type { Starter, StarterFacts, StarterFile } from '../starters'
import { createTemplateFiles } from '../template/starterFiles'
import { createVuePackageJson, createVueThemeFiles } from '../vueFiles'

/** Nuxt's code folder: what `~` names in the app. */
const CODE_FOLDER = 'app/'

/** The files of the Nuxt app `facts` describe. */
function createFiles(facts: StarterFacts): StarterFile[] {
  const x = facts.isTypeScript ? 'ts' : 'js'
  // msw's worker, copied into public/, which Nuxt serves from the root of the site.
  const worker = facts.libraries.includes('msw') ? 'msw init public --no-save && ' : ''
  const packageJson = createVuePackageJson(facts, {
    scripts: {
      dev: `${worker}nuxt dev`,
      build: `${worker}nuxt build`,
      preview: 'nuxt preview',
      // The server the build writes, on PORT (3000 by default).
      start: 'node .output/server/index.mjs',
    },
    // Nuxt writes the types of the app in .nuxt first.
    typecheck: 'nuxt prepare && vue-tsc -b --noEmit',
    gildPackages: [NUXT_PACKAGE],
    dependencies: ['nuxt', 'vue'],
    devDependencies: ['@vitejs/plugin-vue'],
  })
  return [
    { path: 'package.json', content: packageJson },
    ...createVueThemeFiles(facts, { codeFolder: CODE_FOLDER, setupPlugins: NUXT_SETUP_PLUGINS }),
    {
      path: `${CODE_FOLDER}plugins/gild.${x}`,
      content: createNuxtPluginSource('../theme/plugins'),
    },
    ...createTemplateFiles('nuxt', facts),
  ]
}

export const nuxtStarter: Starter = {
  title: 'Nuxt',
  label: 'Nuxt: Vue pages, rendered on a server',
  ui: 'vue',
  renderings: ['ssr'],
  hasLibraries: true,
  createFiles,
}
