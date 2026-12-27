import cliPkg from 'packages/cli/package.json'
import corePkg from 'packages/core/package.json'
import mcpPkg from 'packages/mcp/package.json'
import markdownPkg from 'packages/react-markdown/package.json'
import reactPkg from 'packages/react/package.json'
import reactHybridPkg from 'packages/react-hybrid/package.json'
import reactNativeMarkdownPkg from 'packages/react-native-markdown/package.json'
import reactNativePkg from 'packages/react-native/package.json'
import vueMarkdownPkg from 'packages/vue-markdown/package.json'
import vuePkg from 'packages/vue/package.json'
import type { DocsSection } from '#src/common/nav'

/** The React range the React package supports: its peer dependency. */
export const COMPONENT_LIBRARY_REACT_RANGE = reactPkg.peerDependencies.react

/** The package an app installs and imports from. */
export const APP_PACKAGE = reactPkg.name

/** The version of that package: what the sandbox exports of the demos pin. */
export const APP_PACKAGE_VERSION = reactPkg.version

/** The package an app takes its theme from, and its version: the sandbox exports pin it too. */
export const CORE_PACKAGE = corePkg.name
export const CORE_PACKAGE_VERSION = corePkg.version

/** The version of each package this build documents, as it is in its package.json. */
export const PACKAGE_VERSIONS: Record<DocsSection, string> = {
  react: reactPkg.version,
  markdown: markdownPkg.version,
  vue: vuePkg.version,
  'vue-markdown': vueMarkdownPkg.version,
  'react-native': reactNativePkg.version,
  'react-native-markdown': reactNativeMarkdownPkg.version,
  'react-hybrid': reactHybridPkg.version,
  cli: cliPkg.version,
  mcp: mcpPkg.version,
}
