import { sections, type ComponentNavItem } from '@gild-ui/docs-content'
import type { DocsSection } from 'src/common/nav'
import { PACKAGE_VERSIONS } from 'src/common/packageVersions'

/** Where the packages live: the repository's main branch. */
export const GITHUB_TREE = 'https://github.com/soroush-tech/gild-ui/tree/main'

export interface PackageInfo {
  /** The package's docs section: its URL segment. Its folder and npm name are looked up from it. */
  id: DocsSection
  name: string
  description: string
  version: string
  npm: string
  github: string
  /** The docs section of the package. */
  docs: DocsSection
}

const npmOf = (id: DocsSection) => `https://www.npmjs.com/package/${sections[id].npm}`
const githubOf = (id: DocsSection) => `${GITHUB_TREE}/packages/${sections[id].dir}`

/** The packages the docs are about, the ones with a docs section first. */
export const PACKAGES: PackageInfo[] = [
  {
    id: 'react',
    name: 'Gild UI for React',
    description:
      'The components: layout, inputs, feedback, navigation and overlays, with a theme to match your brand.',
    version: PACKAGE_VERSIONS.react,
    npm: npmOf('react'),
    github: githubOf('react'),
    docs: 'react',
  },
  {
    id: 'markdown',
    name: 'Markdown',
    description:
      'The companion library: render markdown, edit it live, highlight code and draw diagrams with the same tokens.',
    version: PACKAGE_VERSIONS.markdown,
    npm: npmOf('markdown'),
    github: githubOf('markdown'),
    docs: 'markdown',
  },
  {
    id: 'vue',
    name: 'Gild UI for Vue',
    description:
      'The components of Gild UI for React with the same names, props, slots and themes, as Vue 3 components.',
    version: PACKAGE_VERSIONS.vue,
    npm: npmOf('vue'),
    github: githubOf('vue'),
    docs: 'vue',
  },
  {
    id: 'vue-markdown',
    name: 'Markdown for Vue',
    description:
      'The Preview and CodeBlock of Markdown as Vue components, with the same markup and tokens.',
    version: PACKAGE_VERSIONS['vue-markdown'],
    npm: npmOf('vue-markdown'),
    github: githubOf('vue-markdown'),
    docs: 'vue-markdown',
  },
  {
    id: 'react-native',
    name: 'Gild UI for React Native',
    description:
      'The components of Gild UI for React with the same names, props, slots and themes, drawn with the views of a phone.',
    version: PACKAGE_VERSIONS['react-native'],
    npm: npmOf('react-native'),
    github: githubOf('react-native'),
    docs: 'react-native',
  },
  {
    id: 'react-native-markdown',
    name: 'Markdown for React Native',
    description:
      'The Preview and CodeBlock of Markdown as native views and texts, colored by the same theme.',
    version: PACKAGE_VERSIONS['react-native-markdown'],
    npm: npmOf('react-native-markdown'),
    github: githubOf('react-native-markdown'),
    docs: 'react-native-markdown',
  },
  {
    id: 'cli',
    name: 'Command line',
    description:
      'Sets Gild UI up in an existing React app with one command, showing every change first.',
    version: PACKAGE_VERSIONS.cli,
    npm: npmOf('cli'),
    github: githubOf('cli'),
    docs: 'cli',
  },
]

/** A component's source folder on GitHub - the one its README is in. */
export const sourceUrlOf = (item: ComponentNavItem): string =>
  `${GITHUB_TREE}/packages/${sections[item.pkg].dir}/src/${item.readmePath.replace(/\/README\.md$/, '')}`
