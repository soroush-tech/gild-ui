// The Astro + Vue starter: HTML pages whose parts are Vue components drawn with Gild UI, each an app
// of its own that renders inside the providers. A Vue server render writes no style element, so
// the app's middleware puts the styles each page uses in its head, with `extractPageStyles`. Its
// files are the templates in templates/astro-vue/ (see templates/templates.md); this module adds
// package.json and the theme files of a Vue app.
import type { Starter, StarterFacts, StarterFile } from '../starters'
import { createTemplateFiles } from '../template/starterFiles'
import { createVuePackageJson, createVueThemeFiles } from '../vueFiles'

/** The files of the Astro + Vue app `facts` describe. */
function createFiles(facts: StarterFacts): StarterFile[] {
  const isServer = facts.rendering === 'ssr'
  const packageJson = createVuePackageJson(facts, {
    scripts: {
      dev: 'astro dev',
      build: 'astro build',
      preview: 'astro preview',
      // An SSR app runs the server the build writes, on HOST and PORT (4321 by default).
      ...(isServer ? { start: 'node dist/server/entry.mjs' } : {}),
    },
    // astro check reads the .astro pages, and vue-tsc the components.
    typecheck: 'astro check && vue-tsc --noEmit',
    dependencies: [
      ...(isServer ? (['@astrojs/node'] as const) : ([] as const)),
      '@astrojs/vue',
      'astro',
      'vue',
    ],
    devDependencies: facts.isTypeScript ? ['@astrojs/check'] : [],
  })
  return [
    { path: 'package.json', content: packageJson },
    ...createVueThemeFiles(facts),
    ...createTemplateFiles('astro-vue', facts),
  ]
}

export const astroVueStarter: Starter = {
  title: 'Astro + Vue',
  label: 'Astro + Vue: HTML pages whose parts are Vue components',
  ui: 'vue',
  renderings: ['ssr', 'ssg'],
  hasLibraries: true,
  createFiles,
}
