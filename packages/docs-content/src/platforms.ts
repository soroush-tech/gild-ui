import type { DocsPackage } from './registry'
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
  /**
   * The members of each family of those components, a page each at `/<route>/<Family>/<Member>/`:
   * the READMEs in the family's folder (`src/Accordion/AccordionSummary/README.md`), its primary's
   * among them.
   */
  members: Readonly<Record<string, readonly string[]>>
}

// The components of Vue, React Native and React Hybrid with a page: the entry points whose folder
// has a README, and the members of their families, written by `pnpm gen:platform-components` from
// the files (`node/platformComponents.ts`), so a new component's README gives it a page. A test fails
// when the file is out of date.
const PLATFORM_COMPONENTS = platformComponents as Record<
  'vue' | 'react-native' | 'react-hybrid',
  Omit<PlatformDocs, 'react'>
>

/**
 * The components and entry points React documents on a page of its docs rather than on a component
 * page of their own: the path of that page in the React section. The theme's and the style's names
 * are pages of React Hybrid's, which has a README for each.
 */
export const reactDocsOf: Readonly<Record<string, string>> = {
  Direction: '/engine/#right-to-left',
  motion: '/motion/',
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
/**
 * The lowercase pages of a section of the other platforms, each with the file that is its page, from the
 * repo's root: `/vue/nuxt/` documents the Nuxt module, `@gild-ui/nuxt`, with its README, as `/react/next/`
 * documents `@gild-ui/next`. A package of the platform that one page covers, not a section of its own.
 */
export const platformGuides: Readonly<
  Partial<Record<PlatformSection, Readonly<Record<string, string>>>>
> = {
  vue: { nuxt: 'packages/nuxt/README.md' },
}

const MARKDOWN_COMPONENTS = { components: ['Preview', 'CodeBlock'], members: {} }

/** What each of the sections of the other platforms documents. */
export const platformSections: Record<PlatformSection, PlatformDocs> = {
  vue: { react: 'react', ...PLATFORM_COMPONENTS.vue },
  'vue-markdown': { react: 'markdown', ...MARKDOWN_COMPONENTS },
  'react-native': { react: 'react', ...PLATFORM_COMPONENTS['react-native'] },
  'react-native-markdown': { react: 'markdown', ...MARKDOWN_COMPONENTS },
  'react-hybrid': { react: 'react', ...PLATFORM_COMPONENTS['react-hybrid'] },
}

/** Every section of the other platforms, in the order the site lists them. */
export const platformSectionIds = Object.keys(platformSections) as PlatformSection[]

/** Whether a section is one of the other platforms'. */
export const isPlatformSection = (id: string): id is PlatformSection => id in platformSections
