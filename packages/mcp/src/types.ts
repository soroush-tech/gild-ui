// The shape of the generated content bundle. Declared locally rather than imported
// from @gild-ui/docs-content so the published package's .d.ts stays self-contained
// (docs-content is a private workspace package and never reaches npm).

/** The packages the tools take, each the name of a Gild UI package without its scope. */
export const PACKAGES = [
  'react',
  'react-markdown',
  'vue',
  'vue-markdown',
  'react-native',
  'react-native-markdown',
  'react-hybrid',
] as const

export type PackageId = (typeof PACKAGES)[number]

export interface ComponentRecord {
  /** PascalCase component name, as exported. */
  name: string
  /** The component's name in kebab case, which a client may look it up by. */
  slug: string
  /** The package the component ships from, as the tools take it: one of `PACKAGES`. */
  pkg: string
  /** The npm package a consumer installs. */
  packageName: string
  /**
   * Category in the component taxonomy of `@gild-ui/react`; the components of the markdown
   * packages, Vue, React Native and React Hybrid are uncategorized.
   */
  category?: string
  /** For a member of a family (`MenuList` of `Menu`), the family - its subpath is the family's. */
  family?: string
  /** The exact import statement for this component. */
  importPath: string
  /** First prose sentence of the README - a one-line summary. */
  summary: string
  /** README prose before the props reference: what it is and how it composes. */
  intro: string
  /** The props reference: props, token values, defaults. */
  api: string
  /** The README's `## Examples` section. Empty when absent. */
  examples: string
  /** Canonical documentation URL. */
  url: string
}

export interface DocRecord {
  /** Stable identifier used by the `get_doc` tool. */
  id: string
  title: string
  /** One-line description for the doc index. */
  summary: string
  /** Full markdown (or source code, for the copy-verbatim references). */
  body: string
  /** Canonical documentation URL, when the doc has a page on the site. */
  url?: string
}

/** One theme scale, flattened to leaf paths so it reads as a token contract. */
export interface TokenScale {
  name: string
  /** Dotted path within the scale to its value, e.g. `primary.main`. */
  tokens: Array<{ path: string; value: string | number }>
}

/** The docs of one version of Gild UI: what the tools serve when asked for that version. */
export interface VersionContent {
  /** The version of `@gild-ui/react` the docs describe: the family's version. */
  version: string
  components: ComponentRecord[]
  docs: DocRecord[]
  tokens: TokenScale[]
}

/** The guide of one step of `migrate` of `@gild-ui/cli`, from the step's README. */
export interface MigrationGuide {
  /** The step's id, the name of its folder: `gild-ui-0.4.0`. */
  id: string
  /** The version an app is on after the step. */
  version: string
  /** The versions the step starts from: `0.3.x`, or `2.x` of `@soroush.tech/design-system`. */
  from: string
  title: string
  /** The first sentence of the README: what the step moves. */
  summary: string
  /** The README, without the sections about the step's own source files and fixtures. */
  body: string
  /** The page of the command line, which says what to check once the app runs. */
  url: string
}

export interface ContentBundle extends VersionContent {
  /** The version of `@gild-ui/mcp` that serves the bundle: the server's own version. */
  serverVersion: string
  /** Every step of `migrate`, in the order the command line runs them. */
  migrations: MigrationGuide[]
  /** The docs of each earlier release of Gild UI, the newest first, as they were at its release. */
  releases: VersionContent[]
}
