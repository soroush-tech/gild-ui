// The Vike + Vue starter: a Vue app on Gild UI, rendered by vike-vue, prerendered or rendered on a
// server. Its files are the templates in templates/vike-vue/ (see templates/templates.md); this
// module adds what is computed: package.json, from the libraries picked, and the theme files of a
// Vue app (`../vueFiles`), which `init` writes too.
import type { Starter, StarterFacts, StarterFile } from '../starters'
import { createTemplateFiles } from '../template/starterFiles'
import { createVuePackageJson, createVueThemeFiles } from '../vueFiles'

/** The files of the Vike + Vue app `facts` describe. */
function createFiles(facts: StarterFacts): StarterFile[] {
  const packageJson = createVuePackageJson(facts, {
    scripts: {
      dev: 'vite',
      build: 'vite build',
      preview: 'vite preview',
      // An SSR app runs the server the build writes, on PORT (3000 by default).
      ...(facts.rendering === 'ssr' ? { start: 'node dist/server/index.mjs' } : {}),
    },
    dependencies: ['vike', 'vike-vue', 'vue'],
    devDependencies: ['@vitejs/plugin-vue', 'vite'],
  })
  return [
    { path: 'package.json', content: packageJson },
    ...createVueThemeFiles(facts),
    ...createTemplateFiles('vike-vue', facts),
  ]
}

export const vikeVueStarter: Starter = {
  title: 'Vike + Vue',
  label: 'Vike + Vue (recommended for Vue): Vue pages, prerendered or rendered on a server',
  ui: 'vue',
  renderings: ['isomorphic', 'ssr'],
  hasLibraries: true,
  createFiles,
}
