import { componentByName, componentLinkPath, docPagePath, type DocsPackage } from './registry'
import { sectionIds, sections } from './sections'
import platformComponents from './platformComponents.json'

/**
 * Gild UI's sections for Vue and React Native, their markdown packages, and React Hybrid (the
 * components written once for the web and React Native). The site documents each from its READMEs:
 * a component's page is its README, with a link to the React page of the same component, whose
 * props are the same by design.
 */
export type PlatformSection =
  | 'vue'
  | 'vue-markdown'
  | 'react-native'
  | 'react-native-markdown'
  | 'react-hybrid'

export interface PlatformDocs {
  /** The React section of the same components, whose page of a component has its live example. */
  react: DocsPackage
  /**
   * The components with a page at `/<route>/<Name>/`: the entry points whose folder has a README
   * (`src/<Name>/README.md`). `platforms.test.ts` holds the list to the package.
   */
  components: readonly string[]
}

// The components of Vue, React Native and React Hybrid with a page: the entry points whose folder
// has a README, written by `pnpm gen:platform-components` from the files
// (`node/platformComponents.ts`), so a new component's README gives it a page. A test fails when the
// file is out of date.
const PLATFORM_COMPONENTS = platformComponents as Record<
  'vue' | 'react-native' | 'react-hybrid',
  readonly string[]
>

/**
 * The components and entry points React documents on a page of its docs rather than on a component
 * page of their own: the path of that page in the React section. The theme's and the style's names
 * are pages of React Hybrid's, which has a README for each.
 */
export const reactDocsOf: Readonly<Record<string, string>> = {
  Direction: '/engine/#right-to-left',
  ThemeProvider: '/theme/',
  ThemeScript: '/theme/#several-themes-and-a-switch',
  useSwitchTheme: '/theme/#several-themes-and-a-switch',
  useTheme: '/theme/#reading-the-theme-and-the-window',
  styled: '/style/#styledcomponent',
}

/**
 * The entry points of a section that React has no counterpart of: React Hybrid's `animated`, the
 * motion driver of a phone.
 */
export const platformOnly: Readonly<Partial<Record<PlatformSection, readonly string[]>>> = {
  'react-hybrid': ['animated'],
}
const MARKDOWN_COMPONENTS = ['Preview', 'CodeBlock'] as const

/** What each of the sections of the other platforms documents. */
export const platformSections: Record<PlatformSection, PlatformDocs> = {
  vue: { react: 'react', components: PLATFORM_COMPONENTS.vue },
  'vue-markdown': { react: 'markdown', components: MARKDOWN_COMPONENTS },
  'react-native': { react: 'react', components: PLATFORM_COMPONENTS['react-native'] },
  'react-native-markdown': { react: 'markdown', components: MARKDOWN_COMPONENTS },
  'react-hybrid': { react: 'react', components: PLATFORM_COMPONENTS['react-hybrid'] },
}

/** Every section of the other platforms, in the order the site lists them. */
export const platformSectionIds = Object.keys(platformSections) as PlatformSection[]

/** Whether a section is one of the other platforms'. */
export const isPlatformSection = (id: string): id is PlatformSection => id in platformSections

/** Where a link of a README lands: a section of the site, and the path in it. */
export interface LinkTarget {
  section: DocsPackage | PlatformSection
  path: string
}

// `../View/README.md`, `../useTheme/README.md`: a component or an entry point of the same package.
const SIBLING = /^\.\.\/([A-Za-z]\w*)\/(?:README\.md)?(#[\w-]+)?$/
// `../../../react/src/Button/README.md`, `../../../../react/src/Tabs/Tab/README.md` (a member of a
// family), `../react/docs/engine.md#right-to-left`: a file of a package, by its folder.
const PACKAGE_FILE =
  /^(?:\.\.\/)+([a-z][\w-]*)\/(?:src\/(?:[A-Z]\w*\/)?([A-Z]\w*)\/(?:README\.md)?|docs\/([\w-]+\.md))(#[\w-]+)?$/
// `src/Button/README.md`, `src/Tabs/Tabs/README.md`, from the README of the package: a component of
// its own - a member of a family by its family's page.
const OWN_FILE = /^(?:\.\/)?src\/([A-Za-z]\w*)\/(?:[A-Z]\w*\/)?(?:README\.md)?(#[\w-]+)?$/

const componentTarget = (section: string, name: string, hash: string): LinkTarget | undefined => {
  if (isPlatformSection(section)) {
    return platformSections[section].components.includes(name)
      ? { section, path: `/${name}/${hash}` }
      : undefined
  }
  const item = componentByName.get(name)
  return item?.pkg === section
    ? { section: item.pkg, path: componentLinkPath(item, hash) }
    : undefined
}

/**
 * Where a link of a README of the other platforms lands on the site: a component of its own
 * package (`../View/README.md`, from a README of `from`, or `src/View/README.md`, from the README of
 * the package), a component of another package
 * (`../../../react/src/Button/README.md`), or a doc of the React package
 * (`../react/docs/engine.md#right-to-left`). Undefined for any other link.
 */
export const platformLinkTarget = (href: string, from: PlatformSection): LinkTarget | undefined => {
  const sibling = SIBLING.exec(href) ?? OWN_FILE.exec(href)
  if (sibling) return componentTarget(from, sibling[1], sibling[2] ?? '')
  const file = PACKAGE_FILE.exec(href)
  const section = file && sectionIds.find((id) => sections[id].dir === file[1])
  if (!section) return undefined
  const [, , name, doc, hash = ''] = file
  if (name) return componentTarget(section, name, hash)
  const docPath = section === 'react' ? docPagePath(doc) : undefined
  return docPath ? { section: 'react', path: `${docPath}${hash}` } : undefined
}
