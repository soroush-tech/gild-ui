import type { DocsSection } from './sections'

// Alone in a module of its own, with no import that runs: the docs app's route files read it
// when Vike loads its config, in plain Node, where nothing else of this package can be loaded.

/**
 * Where each section is on the docs site (`/<route>/`): `react`, and `react/markdown` for the
 * markdown package, whose pages are grouped under the platform - as the markdown packages of Vue
 * and React Native are under theirs. `@gild-ui/react-hybrid` is a platform of its own: `react-hybrid`.
 */
export const sectionRoutes: Record<DocsSection, string> = {
  react: 'react',
  markdown: 'react/markdown',
  vue: 'vue',
  'vue-markdown': 'vue/markdown',
  'react-native': 'react-native',
  'react-native-markdown': 'react-native/markdown',
  'react-hybrid': 'react-hybrid',
  'styled-system': 'styled-system',
  mcp: 'mcp',
  'ui-spec': 'ui-spec',
  cli: 'cli',
}
