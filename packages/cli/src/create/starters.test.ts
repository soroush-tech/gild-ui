// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { isFirstImport } from '#src/plan/rootEdit'
import { isSetupRunOnImport } from '#src/templates/templates'
import type { Library } from './libraries'
import { STARTERS, type StarterFacts } from './starters'

const FACTS: StarterFacts = {
  name: 'myApp',
  packageName: 'my-app',
  title: 'My App',
  isTypeScript: true,
  rendering: 'isomorphic',
  libraries: [],
  scheme: 'light',
  hasSampleData: true,
  version: '0.1.0',
}

// msw and Redux Toolkit add imports of their own to the entries; one data and one state library,
// as create takes no more of a job.
const LIBRARIES: Library[] = ['tanstack-query', 'msw', 'redux-toolkit', 'react-hook-form']
// The same, for a Vue app: Pinia is its library of state.
const VUE_LIBRARIES: Library[] = ['tanstack-query', 'msw', 'pinia', 'vee-validate']

// The entries of each starter that import the setup module before any other import, by their path
// without the extension, with the specifier of the setup module from there: the modules an entry
// imports run after it, so a module that styles as it loads finds the engine configured.
const ENTRIES: Record<string, Record<string, string>> = {
  vike: {
    'src/pages/+onCreateGlobalContext': '../theme/setup',
    'src/pages/index/Page.test': '../../theme/setup',
  },
  astro: { 'src/components/Home.test': '../theme/setup' },
  'react-router': {
    'src/main': './theme/setup',
    'src/pages/index/Page.test': '../../theme/setup',
  },
  next: {
    'src/app/layout': '../theme/setup',
    'src/instrumentation': './theme/setup',
    'src/instrumentation-client': './theme/setup',
    'src/app/page.test': '../theme/setup',
  },
  'vike-vue': {
    'src/pages/+onCreateGlobalContext': '../theme/setup',
    'src/pages/index/Page.test': '../../theme/setup',
  },
  'vue-router': {
    'src/main': './theme/setup',
    'src/pages/index/Page.test': '../../theme/setup',
  },
  'astro-vue': { 'src/components/Home.test': '../theme/setup' },
  // Nuxt runs the setup module itself, from Gild UI's module: the tests import it first.
  nuxt: { 'app/components/Home.test': '../theme/setup' },
}

// The setup module of each starter, by its path without the extension: Nuxt's code folder is app/.
const setupOf = (name: string) => (name === 'nuxt' ? 'app/theme/setup' : 'src/theme/setup')

describe('every starter', () => {
  describe.each(Object.entries(STARTERS))('%s', (name, starter) => {
    it.each([true, false])(
      'imports the setup module first in each entry, which configures the engine as it loads (TypeScript: %s)',
      (isTypeScript) => {
        const files = starter.createFiles({
          ...FACTS,
          isTypeScript,
          rendering: starter.renderings[0],
          libraries: starter.hasLibraries ? (starter.ui === 'vue' ? VUE_LIBRARIES : LIBRARIES) : [],
        })
        const byStem = new Map(
          files.map(({ path, content }) => [path.replace(/\.[jt]sx?$/, ''), content])
        )
        expect(isSetupRunOnImport(byStem.get(setupOf(name))!)).toBe(true)
        for (const [stem, specifier] of Object.entries(ENTRIES[name])) {
          expect(isFirstImport(byStem.get(stem)!, specifier), stem).toBe(true)
        }
        expect(files.every(({ content }) => !content.includes('"sideEffects"'))).toBe(true)
      }
    )
  })

  it('has an entry listed for each starter', () => {
    expect(Object.keys(ENTRIES).sort()).toEqual(Object.keys(STARTERS).sort())
  })
})
