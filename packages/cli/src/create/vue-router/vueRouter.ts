// The Vue Router starter: a single-page Vue app on Gild UI, on Vite, the Vue counterpart of the
// React Router starter. Its files are the templates in templates/vue-router/ (see
// templates/templates.md); this module adds package.json and the theme files of a Vue app.
import type { Starter, StarterFacts, StarterFile } from '../starters'
import { createTemplateFiles } from '../template/starterFiles'
import { createVuePackageJson, createVueThemeFiles } from '../vueFiles'

/** The files of the Vue Router app `facts` describe. */
function createFiles(facts: StarterFacts): StarterFile[] {
  const packageJson = createVuePackageJson(facts, {
    scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
    dependencies: ['vue', 'vue-router'],
    devDependencies: ['@vitejs/plugin-vue', 'vite'],
  })
  return [
    { path: 'package.json', content: packageJson },
    ...createVueThemeFiles(facts),
    ...createTemplateFiles('vue-router', facts),
  ]
}

export const vueRouterStarter: Starter = {
  title: 'Vue Router',
  label: 'Vue Router: a single-page Vue app, rendered in the browser',
  ui: 'vue',
  renderings: ['spa'],
  hasLibraries: true,
  createFiles,
}
