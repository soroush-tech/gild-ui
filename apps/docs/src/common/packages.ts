import { sections, type ComponentNavItem } from '@gild-ui/docs-content'
import type { DocsSection } from '#src/common/nav'
import { PACKAGE_VERSIONS } from '#src/common/packageVersions'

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

/** A package with a docs section: its version and links are looked up from its id. */
const packageOf = (id: DocsSection, name: string, description: string): PackageInfo => ({
  id,
  name,
  description,
  version: PACKAGE_VERSIONS[id],
  npm: npmOf(id),
  github: githubOf(id),
  docs: id,
})

/** The packages the docs are about, the ones with a docs section first. */
export const PACKAGES: PackageInfo[] = [
  packageOf(
    'react',
    'Gild UI for React',
    'The components: layout, inputs, feedback, navigation and overlays, with a theme to match your brand.'
  ),
  packageOf(
    'markdown',
    'Markdown',
    'The companion library: render markdown, edit it live, highlight code and draw diagrams with the same tokens.'
  ),
  packageOf(
    'vue',
    'Gild UI for Vue',
    'The components of Gild UI for React with the same names, props, slots and themes, as Vue 3 components.'
  ),
  packageOf(
    'vue-markdown',
    'Markdown for Vue',
    'The Preview and CodeBlock of Markdown as Vue components, with the same markup and tokens.'
  ),
  packageOf(
    'react-native',
    'Gild UI for React Native',
    'The components of Gild UI for React with the same names, props, slots and themes, drawn with the views of a phone.'
  ),
  packageOf(
    'react-native-markdown',
    'Markdown for React Native',
    'The Preview and CodeBlock of Markdown as native views and texts, colored by the same theme.'
  ),
  packageOf(
    'react-hybrid',
    'Gild UI for React Hybrid',
    'The components of Gild UI for React with the same names, props, slots and themes, written once for the web and React Native.'
  ),
  packageOf(
    'cli',
    'Command line',
    'Starts an app on Gild UI, sets it up in an existing React app, and moves an app to the latest version, each showing every change first.'
  ),
  packageOf(
    'mcp',
    'MCP server',
    'Serves every component, its props and the token contract to AI coding tools, hosted or over stdio.'
  ),
]

/** A component's source folder on GitHub - the one its README is in. */
export const sourceUrlOf = (item: ComponentNavItem): string =>
  `${GITHUB_TREE}/packages/${sections[item.pkg].dir}/src/${item.readmePath.replace(/\/README\.md$/, '')}`
